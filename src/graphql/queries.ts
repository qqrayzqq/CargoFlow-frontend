import { gql } from "@apollo/client/core";

export const GET_CURRENT_USER = gql`
  query GetCurrentUser {
    getCurrentUser {
      id
      username
      email
      fullName
      isActive
      role
    }
  }
`;

export const GET_USER_BY_ID = gql`
  query GetUserById($id: ID!) {
    getUserById(id: $id) {
      id
      username
      email
      fullName
      isActive
      role
    }
  }
`;

export const GET_ALL_USERS = gql`
  query GetAllUsers {
    getAllUsers {
      id
      username
      email
      fullName
      isActive
      role
    }
  }
`;

export const GET_MY_SHIPMENTS = gql`
  query GetMyShipments {
    getMyShipments {
      id
      trackingNumber
      status
      createdAt
      fromAddress {
        city
        country
      }
      toAddress {
        city
        country
      }
      parcels {
        isFragile
      }
    }
  }
`;

export const GET_ALL_SHIPMENTS = gql`
  query GetAllShipments($page: Int, $size: Int) {
    getAllShipments(page: $page, size: $size) {
      id
      trackingNumber
      status
      createdAt
      shipper {
        id
        fullName
      }
      carrier {
        id
        name
      }
      fromAddress {
        city
        country
      }
      toAddress {
        city
        country
      }
      parcels {
        isFragile
      }
    }
  }
`;

export const GET_SHIPMENT_BY_ID = gql`
  query GetShipmentById($id: ID!) {
    getShipmentById(id: $id) {
      id
      trackingNumber
      status
      createdAt
      shipper {
        id
        fullName
        email
      }
      carrier {
        id
        name
        contactPhone
      }
      fromAddress {
        id
        country
        city
        zip
        street
        buildingNumber
      }
      toAddress {
        id
        country
        city
        zip
        street
        buildingNumber
      }
      parcels {
        id
        weight
        width
        height
        length
        isFragile
        description
      }
      events {
        id
        status
        location
        comment
        createdAt
      }
    }
  }
`;

export const GET_SHIPMENT_BY_TRACKING_NUMBER = gql`
  query GetShipmentByTrackingNumber($trackingNumber: String!) {
    getShipmentByTrackingNumber(trackingNumber: $trackingNumber) {
      id
      trackingNumber
      status
      createdAt
      fromAddress {
        city
        country
      }
      toAddress {
        city
        country
      }
      parcels {
        weight
        width
        height
        length
        isFragile
        description
      }
      events {
        id
        status
        location
        comment
        createdAt
      }
    }
  }
`;

export const GET_SHIPMENT_PRICE = gql`
  query GetShipmentPrice($id: ID!) {
    shipmentPrice(id: $id)
  }
`;

export const SEARCH_ADDRESSES = gql`
  query SearchAddresses($query: String!) {
    searchAddresses(query: $query) {
      id
      country
      zip
      city
      street
      buildingNumber
    }
  }
`;

export const GET_SHIPMENTS_BY_SHIPPER = gql`
  query GetShipmentsByShipper($shipperId: ID!) {
    getShipmentsByShipperId(shipperId: $shipperId) {
      id
      trackingNumber
      status
      createdAt
      carrier {
        name
      }
      fromAddress {
        city
        country
      }
      toAddress {
        city
        country
      }
    }
  }
`;

export const GET_ALL_CARRIERS = gql`
  query GetAllCarriers {
    getAllCarriers {
      id
      name
      contactPhone
      isActive
    }
  }
`;
