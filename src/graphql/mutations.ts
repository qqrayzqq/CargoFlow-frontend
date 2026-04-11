import { gql } from "@apollo/client/core";

export const REGISTER = gql`
  mutation Register($input: RegisterInput!) {
    register(input: $input)
  }
`;

export const LOGIN = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input)
  }
`;

export const UPDATE_USER = gql`
  mutation UpdateUser($input: UpdateUserInput!) {
    updateUser(input: $input)
  }
`;

export const DEACTIVATE_USER = gql`
  mutation DeactivateUser($id: ID!) {
    deactivateUser(id: $id)
  }
`;

export const CREATE_SHIPMENT = gql`
  mutation CreateShipment($input: CreateShipmentInput!) {
    createShipment(input: $input) {
      id
      trackingNumber
    }
  }
`;

export const UPDATE_SHIPMENT_STATUS = gql`
  mutation UpdateShipmentStatus($id: ID!, $status: ShipmentStatus!) {
    updateShipmentStatus(id: $id, status: $status) {
      id
      status
    }
  }
`;

export const ASSIGN_CARRIER = gql`
  mutation AssignCarrier($id: ID!, $carrierId: ID!) {
    assignCarrier(id: $id, carrierId: $carrierId) {
      id
      carrier {
        id
        name
      }
    }
  }
`;

export const CANCEL_SHIPMENT = gql`
  mutation CancelShipment($id: ID!) {
    cancelShipment(id: $id)
  }
`;

export const ADD_SHIPMENT_EVENT = gql`
  mutation AddShipmentEvent($shipmentId: ID!, $status: ShipmentStatus!, $location: String, $comment: String) {
    addShipmentEvent(shipmentId: $shipmentId, status: $status, location: $location, comment: $comment) {
      id
      status
      location
      comment
      createdAt
    }
  }
`;

export const CREATE_CARRIER = gql`
  mutation CreateCarrier($input: CreateCarrierInput!) {
    createCarrier(input: $input) {
      id
      name
      contactPhone
      isActive
    }
  }
`;

export const DEACTIVATE_CARRIER = gql`
  mutation DeactivateCarrier($id: ID!) {
    deactivateCarrier(id: $id)
  }
`;

export const ACTIVATE_CARRIER = gql`
  mutation ActivateCarrier($id: ID!) {
    activateCarrier(id: $id)
  }
`;
