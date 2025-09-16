import { type Event, type InsertEvent, type Registration, type InsertRegistration } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Events
  createEvent(event: InsertEvent): Promise<Event>;
  getEvent(id: string): Promise<Event | undefined>;
  getAllEvents(): Promise<Event[]>;
  updateEvent(id: string, event: Partial<Event>): Promise<Event | undefined>;
  deleteEvent(id: string): Promise<boolean>;
  
  // Registrations
  createRegistration(registration: InsertRegistration): Promise<Registration>;
  getRegistration(id: string): Promise<Registration | undefined>;
  getRegistrationsByEvent(eventId: string): Promise<Registration[]>;
  getAllRegistrations(): Promise<Registration[]>;
  updateRegistration(id: string, registration: Partial<Registration>): Promise<Registration | undefined>;
  deleteRegistration(id: string): Promise<boolean>;
  
  // Stats
  getStats(): Promise<{
    totalEvents: number;
    totalRegistrations: number;
    activeQRs: number;
    exports: number;
  }>;
}

export class MemStorage implements IStorage {
  private events: Map<string, Event>;
  private registrations: Map<string, Registration>;
  private exportCount: number;

  constructor() {
    this.events = new Map();
    this.registrations = new Map();
    this.exportCount = 0;
  }

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const id = randomUUID();
    const now = new Date();
    const event: Event = {
      ...insertEvent,
      id,
      description: insertEvent.description ?? null,
      eventDate: insertEvent.eventDate ?? null,
      eventTime: insertEvent.eventTime ?? null,
      qrCodeUrl: null,
      registrationUrl: `/register/${id}`,
      isActive: insertEvent.isActive ?? true,
      createdAt: now,
    };
    this.events.set(id, event);
    return event;
  }

  async getEvent(id: string): Promise<Event | undefined> {
    return this.events.get(id);
  }

  async getAllEvents(): Promise<Event[]> {
    return Array.from(this.events.values()).sort((a, b) => 
      new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async updateEvent(id: string, eventUpdate: Partial<Event>): Promise<Event | undefined> {
    const event = this.events.get(id);
    if (!event) return undefined;
    
    const updatedEvent = { ...event, ...eventUpdate };
    this.events.set(id, updatedEvent);
    return updatedEvent;
  }

  async deleteEvent(id: string): Promise<boolean> {
    return this.events.delete(id);
  }

  async createRegistration(insertRegistration: InsertRegistration): Promise<Registration> {
    const id = randomUUID();
    const now = new Date();
    const registration: Registration = {
      ...insertRegistration,
      id,
      position: insertRegistration.position ?? null,
      email: insertRegistration.email ?? null,
      registeredAt: now,
    };
    this.registrations.set(id, registration);
    return registration;
  }

  async getRegistration(id: string): Promise<Registration | undefined> {
    return this.registrations.get(id);
  }

  async getRegistrationsByEvent(eventId: string): Promise<Registration[]> {
    return Array.from(this.registrations.values())
      .filter(reg => reg.eventId === eventId)
      .sort((a, b) => new Date(b.registeredAt!).getTime() - new Date(a.registeredAt!).getTime());
  }

  async getAllRegistrations(): Promise<Registration[]> {
    return Array.from(this.registrations.values())
      .sort((a, b) => new Date(b.registeredAt!).getTime() - new Date(a.registeredAt!).getTime());
  }

  async updateRegistration(id: string, registrationUpdate: Partial<Registration>): Promise<Registration | undefined> {
    const registration = this.registrations.get(id);
    if (!registration) return undefined;
    
    const updatedRegistration = { ...registration, ...registrationUpdate };
    this.registrations.set(id, updatedRegistration);
    return updatedRegistration;
  }

  async deleteRegistration(id: string): Promise<boolean> {
    return this.registrations.delete(id);
  }

  async getStats(): Promise<{
    totalEvents: number;
    totalRegistrations: number;
    activeQRs: number;
    exports: number;
  }> {
    const totalEvents = this.events.size;
    const totalRegistrations = this.registrations.size;
    const activeQRs = Array.from(this.events.values()).filter(e => e.isActive).length;
    
    return {
      totalEvents,
      totalRegistrations,
      activeQRs,
      exports: this.exportCount,
    };
  }

  incrementExportCount(): void {
    this.exportCount++;
  }
}

export const storage = new MemStorage();
