// Simple in-memory database for CRM
interface Client {
  id: string;
  name: string;
  phone: string;
  telegram_id: number;
  budget?: string;
  property_type?: string;
  location?: string;
  notes?: string;
  status: 'new' | 'contacted' | 'viewing' | 'negotiating' | 'closed' | 'lost';
  created_at: Date;
  updated_at: Date;
}

interface Property {
  id: string;
  title: string;
  type: 'apartment' | 'house' | 'commercial' | 'land';
  price: number;
  location: string;
  area: number;
  rooms?: number;
  description: string;
  status: 'available' | 'reserved' | 'sold';
  created_at: Date;
}

interface Viewing {
  id: string;
  client_id: string;
  property_id: string;
  date: Date;
  status: 'scheduled' | 'completed' | 'cancelled';
  notes?: string;
}

class Database {
  private clients: Map<string, Client> = new Map();
  private properties: Map<string, Property> = new Map();
  private viewings: Map<string, Viewing> = new Map();
  private telegramToClient: Map<number, string> = new Map();

  // Clients
  addClient(client: Omit<Client, 'id' | 'created_at' | 'updated_at'>): Client {
    const id = `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newClient: Client = {
      ...client,
      id,
      created_at: new Date(),
      updated_at: new Date()
    };
    this.clients.set(id, newClient);
    this.telegramToClient.set(client.telegram_id, id);
    return newClient;
  }

  getClientByTelegramId(telegramId: number): Client | undefined {
    const clientId = this.telegramToClient.get(telegramId);
    return clientId ? this.clients.get(clientId) : undefined;
  }

  getClient(id: string): Client | undefined {
    return this.clients.get(id);
  }

  getAllClients(): Client[] {
    return Array.from(this.clients.values());
  }

  updateClient(id: string, updates: Partial<Client>): Client | undefined {
    const client = this.clients.get(id);
    if (client) {
      const updated = { ...client, ...updates, updated_at: new Date() };
      this.clients.set(id, updated);
      return updated;
    }
    return undefined;
  }

  // Properties
  addProperty(property: Omit<Property, 'id' | 'created_at'>): Property {
    const id = `prop_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newProperty: Property = {
      ...property,
      id,
      created_at: new Date()
    };
    this.properties.set(id, newProperty);
    return newProperty;
  }

  getProperty(id: string): Property | undefined {
    return this.properties.get(id);
  }

  getAllProperties(): Property[] {
    return Array.from(this.properties.values());
  }

  getAvailableProperties(): Property[] {
    return Array.from(this.properties.values()).filter(p => p.status === 'available');
  }

  updateProperty(id: string, updates: Partial<Property>): Property | undefined {
    const property = this.properties.get(id);
    if (property) {
      const updated = { ...property, ...updates };
      this.properties.set(id, updated);
      return updated;
    }
    return undefined;
  }

  // Viewings
  addViewing(viewing: Omit<Viewing, 'id'>): Viewing {
    const id = `view_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newViewing: Viewing = { ...viewing, id };
    this.viewings.set(id, newViewing);
    return newViewing;
  }

  getViewing(id: string): Viewing | undefined {
    return this.viewings.get(id);
  }

  getClientViewings(clientId: string): Viewing[] {
    return Array.from(this.viewings.values()).filter(v => v.client_id === clientId);
  }

  getAllViewings(): Viewing[] {
    return Array.from(this.viewings.values());
  }

  updateViewing(id: string, updates: Partial<Viewing>): Viewing | undefined {
    const viewing = this.viewings.get(id);
    if (viewing) {
      const updated = { ...viewing, ...updates };
      this.viewings.set(id, updated);
      return updated;
    }
    return undefined;
  }
}

export const db = new Database();
export type { Client, Property, Viewing };
