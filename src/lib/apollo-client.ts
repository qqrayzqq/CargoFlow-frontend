import { ApolloClient, InMemoryCache, createHttpLink, ApolloLink } from "@apollo/client/core";
import { setContext } from "@apollo/client/link/context";
import { getToken, removeToken } from "./auth";

const TOKEN_ERROR_CODES = new Set(["TOKEN_EXPIRED", "TOKEN_INVALID"]);

function forceLogout() {
  if (typeof window === "undefined") return;
  if (window.location.pathname === "/login") return;
  removeToken();
  window.location.href = "/login";
}

// Intercept at the fetch level — runs before Apollo parses the response,
// so it works regardless of ErrorLink internals or operation.client state.
const authAwareFetch: typeof fetch = async (uri, options) => {
  const response = await fetch(uri as string, options);
  if (typeof window !== "undefined") {
    try {
      const json = await response.clone().json() as {
        errors?: { extensions?: { code?: string } }[];
      };
      if (json.errors?.some(e => TOKEN_ERROR_CODES.has(e.extensions?.code ?? ""))) {
        forceLogout();
      }
    } catch {
      // non-JSON response — let Apollo handle it
    }
  }
  return response;
};

const httpLink = createHttpLink({
  uri: typeof window !== "undefined"
    ? "/api/graphql"
    : (process.env.NEXT_PUBLIC_GRAPHQL_URL || "http://localhost:8080/graphql"),
  fetch: authAwareFetch,
});

// Guard: only send Authorization header when a real token exists
const authLink = setContext((_, { headers }) => {
  const token = getToken();
  return {
    headers: {
      ...headers,
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
  };
});

// Strip __typename from mutation variables to prevent Spring Boot rejection.
// Uses a recursive walk instead of JSON.parse/stringify to avoid the overhead
// of full serialization on every mutation.
function stripTypename<T>(value: T): T {
  if (Array.isArray(value)) return value.map(stripTypename) as unknown as T;
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as object)
        .filter(([k]) => k !== "__typename")
        .map(([k, v]) => [k, stripTypename(v)])
    ) as T;
  }
  return value;
}

const cleanTypeNameLink = new ApolloLink((operation, forward) => {
  if (operation.variables && Object.keys(operation.variables).length > 0) {
    operation.variables = stripTypename(operation.variables);
  }
  return forward(operation);
});

const client = new ApolloClient({
  link: ApolloLink.from([cleanTypeNameLink, authLink, httpLink]),
  cache: new InMemoryCache(),
});

export default client;
