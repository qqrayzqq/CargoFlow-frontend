---
  You are an expert frontend developer. Your task is to build a complete, production-quality React + TypeScript frontend for a logistics SaaS application called **CargoFlow**.

  ---

  ## PROJECT SETUP

  Create a new project inside the current directory using:
  npx create-next-app@latest cargoflow_frontend --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"

  Then install dependencies:
  npm install @apollo/client graphql
  npm install shadcn-ui
  npx shadcn@latest init
  npm install lucide-react
  npm install next-themes
  npm install @radix-ui/react-avatar @radix-ui/react-badge @radix-ui/react-dialog @radix-ui/react-select @radix-ui/react-tabs @radix-ui/react-tooltip
  npm install framer-motion
  npm install react-hot-toast

  ---

  ## BACKEND CONNECTION

  - GraphQL endpoint: http://localhost:8080/graphql
  - Authentication: JWT Bearer token stored in localStorage under key "cargoflow_token"
  - Every authenticated request must include header: Authorization: Bearer <token>
  - Login and Register mutations return a raw JWT string (not an object)
  - No REST endpoints — everything is GraphQL

  Apollo Client setup:
  - Create src/lib/apollo-client.ts
  - Use ApolloClient with InMemoryCache
  - Add authLink middleware that reads token from localStorage and sets Authorization header
  - Export the client and wrap the app in ApolloProvider in layout.tsx

  ---

  ## GRAPHQL SCHEMA (complete — use this exactly)

  ### Types
  type User { id: ID!, username: String!, email: String!, fullName: String!, isActive: Boolean!, role: UserRole! }
  enum UserRole { SHIPPER, MANAGER, ADMIN }

  type Carrier { id: ID!, name: String!, contactPhone: String!, isActive: Boolean! }

  type Address { id: ID!, country: String!, zip: String!, city: String!, street: String!, buildingNumber: String!, latitude: Float, longitude: Float }

  type Parcel { id: ID!, shipmentId: ID!, weight: Float!, width: Float!, height: Float!, length: Float!, isFragile: Boolean!, description: String }

  type ShipmentEvent { id: ID!, shipmentId: ID!, status: ShipmentStatus!, location: String, comment: String, createdAt: String! }

  enum ShipmentStatus { CREATED, PICKED_UP, IN_TRANSIT, AT_HUB, OUT_FOR_DELIVERY, DELIVERED, FAILED_ATTEMPT, RETURNED, CANCELLED }

  type Shipment {
    id: ID!, trackingNumber: String!, status: ShipmentStatus!, createdAt: String!
    shipper: User, carrier: Carrier, fromAddress: Address!, toAddress: Address!
    parcels: [Parcel], events: [ShipmentEvent]
  }

  ### Queries
  - getCurrentUser: User
  - getUserById(id: ID!): User
  - getAllUsers: [User]                          # ADMIN only
  - getMyShipments: [Shipment]
  - getAllShipments(page: Int, size: Int): [Shipment]   # MANAGER/ADMIN only
  - getShipmentById(id: ID!): Shipment
  - getShipmentByTrackingNumber(trackingNumber: String!): Shipment
  - shipmentPrice(id: ID!): Float
  - getAllCarriers: [Carrier]
  - getCarrierById(id: ID!): Carrier
  - searchAddresses(query: String!): [Address]

  ### Mutations
  - register(input: { username, email, password, fullName }): String   # returns JWT
  - login(input: { email, password }): String                          # returns JWT
  - updateUser(input: { username?, email?, password?, fullName? }): Boolean
  - deactivateUser(id: ID!): Boolean                                   # ADMIN only
  - createShipment(input: { fromAddress: AddressInput!, toAddress: AddressInput!, parcels: [CreateParcelInput!]! }): Shipment
  - updateShipmentStatus(id: ID!, status: ShipmentStatus!): Shipment   # MANAGER/ADMIN only
  - assignCarrier(id: ID!, carrierId: ID!): Shipment                   # MANAGER/ADMIN only
  - cancelShipment(id: ID!): Boolean                                   # own shipment or ADMIN
  - addShipmentEvent(shipmentId: ID!, status: ShipmentStatus!, location: String, comment: String): ShipmentEvent  # MANAGER/ADMIN
  - createCarrier(input: { name, contactPhone }): Carrier              # ADMIN only
  - deactivateCarrier(id: ID!): Boolean                                # ADMIN only

  ---

  ## ARCHITECTURE & FILE STRUCTURE

  src/
    app/
      layout.tsx              # ApolloProvider + ThemeProvider + Toaster
      page.tsx                # redirect to /dashboard or /login
      (auth)/
        login/page.tsx
        register/page.tsx
      (dashboard)/
        layout.tsx            # shared sidebar + topbar layout
        dashboard/page.tsx    # main dashboard
        shipments/
          page.tsx            # list of shipments
          new/page.tsx        # create shipment form
          [id]/page.tsx       # shipment detail
        tracking/page.tsx     # public tracking by tracking number
        carriers/page.tsx     # carriers list (MANAGER/ADMIN)
        users/page.tsx        # users list (ADMIN)
        profile/page.tsx      # current user profile + edit
    components/
      layout/
        Sidebar.tsx
        Topbar.tsx
      shipments/
        ShipmentCard.tsx
        ShipmentStatusBadge.tsx
        ShipmentTimeline.tsx
        CreateShipmentForm.tsx
      carriers/
        CarrierCard.tsx
      ui/                     # shadcn components live here
    lib/
      apollo-client.ts
      auth.ts                 # token helpers: getToken, setToken, removeToken, isAuthenticated
    hooks/
      useCurrentUser.ts       # fetches getCurrentUser, exposes user + role
    graphql/
      queries.ts              # all gql query definitions
      mutations.ts            # all gql mutation definitions
    types/
      index.ts                # TypeScript interfaces matching GraphQL types

  ---

  ## AUTHENTICATION & ROLE GUARD

  - After login/register: save JWT to localStorage, redirect to /dashboard
  - On logout: clear localStorage, redirect to /login
  - Protected routes: if no token → redirect to /login (use middleware.ts)
  - Role-based UI: hide/show elements based on user.role from getCurrentUser query
    - SHIPPER: sees own shipments, can create, can cancel own, tracking page
    - MANAGER: everything SHIPPER + all shipments, update status, assign carrier, add events
    - ADMIN: everything MANAGER + manage users, manage carriers

  ---

  ## VISUAL DESIGN

  Style: Corporate SaaS — clean, professional, like Linear or Stripe Dashboard
  Color palette: neutral grays + one strong accent (blue or indigo works well for logistics)
  Both dark and light themes via next-themes (toggle button in Topbar)

  Layout:
  - Left sidebar (240px, collapsible on mobile) with nav links and logo "CargoFlow"
  - Top bar with: page title, dark/light toggle, user avatar + dropdown (profile, logout)
  - Main content area with padding, max-width container

  Typography: Clean sans-serif (Inter via next/font)

  Animations (framer-motion, keep them subtle):
  - Page transitions: fade + slight slide up on mount
  - Cards: fade-in with stagger on list pages
  - Sidebar items: smooth hover highlight
  - Status badge: no animation, just color-coded pill

  Shipment status colors:
  - CREATED → gray
  - PICKED_UP → blue
  - IN_TRANSIT → indigo
  - AT_HUB → purple
  - OUT_FOR_DELIVERY → amber
  - DELIVERED → green
  - FAILED_ATTEMPT → red
  - RETURNED → orange
  - CANCELLED → red/muted

  ---

  ## KEY PAGES — DETAILED BEHAVIOR

  ### /login and /register
  - Clean centered card, logo at top
  - Form validation (required fields, email format)
  - On error from backend: show toast notification
  - Language: both Russian and English labels (bilingual UI)

  ### /dashboard
  - Welcome message with user's fullName
  - Stats cards: total shipments, active shipments, delivered, cancelled
  - Recent shipments table (last 5)

  ### /shipments
  - Table or card grid of shipments
  - Filter by status (dropdown)
  - Each row: tracking number, status badge, from→to cities, date, action button
  - Pagination (page/size params)
  - MANAGER/ADMIN see all shipments; SHIPPER sees only getMyShipments

  ### /shipments/new
  - Multi-step form:
    Step 1: From address (country, city, zip, street, building)
    Step 2: To address
    Step 3: Add parcels (weight, dimensions, isFragile, description) — can add multiple
    Step 4: Review + Submit
  - On success: redirect to /shipments/[id]

  ### /shipments/[id]
  - Full shipment details: addresses, carrier, parcels table, price (shipmentPrice query)
  - Status timeline (ShipmentTimeline component) showing events chronologically
  - MANAGER/ADMIN: "Update Status" dropdown + "Assign Carrier" button
  - MANAGER/ADMIN: "Add Event" form (status, location, comment)
  - SHIPPER: "Cancel Shipment" button (only if status is CREATED)

  ### /tracking
  - Public page (no auth required)
  - Single input field: tracking number
  - On submit: getShipmentByTrackingNumber query
  - Show: current status, timeline of events, from/to city (not full address for privacy)

  ### /carriers (MANAGER/ADMIN only)
  - List of carriers with active/inactive badge
  - ADMIN: "Create Carrier" button → modal with form
  - ADMIN: "Deactivate" button per carrier

  ### /users (ADMIN only)
  - Table of all users with role badge
  - "Deactivate" button per user

  ### /profile
  - Current user info
  - Edit form (fullName, username, email, password)

  ---

  ## IMPORTANT IMPLEMENTATION NOTES

  1. All GraphQL operations must handle loading state (show skeleton or spinner) and error state (show toast)
  2. Use Apollo's useQuery and useMutation hooks everywhere — no fetch/axios
  3. JWT token expires — if GraphQL returns UNAUTHORIZED error, clear token and redirect to /login
  4. The backend runs on port 8080. During development use NEXT_PUBLIC_GRAPHQL_URL=http://localhost:8080/graphql in .env.local
  5. Do NOT create any mock data — connect to real backend from day one
  6. All forms use controlled components with useState
  7. TypeScript strict mode — no "any" types
  8. Use shadcn/ui components as base: Button, Input, Card, Table, Badge, Dialog, Select, Tabs, Avatar, Skeleton, Separator
  9. Responsive: sidebar collapses to hamburger menu on mobile (< 768px)
  10. Show loading skeletons (not spinners) on data-heavy pages (shipments list, dashboard)

  ---

  ## OUTPUT EXPECTATION

  Generate ALL files completely — no placeholders, no "TODO", no "implement this yourself".
  Every page must be functional and connected to the real GraphQL API.
  Start with: package.json dependencies, then apollo-client.ts, then layout files, then pages in the order listed above.
  After generating all files, provide a "How to run" section:
  1. cd cargoflow_frontend
  2. npm install
  3. Create .env.local with NEXT_PUBLIC_GRAPHQL_URL=http://localhost:8080/graphql
  4. npm run dev → http://localhost:3000

  ---