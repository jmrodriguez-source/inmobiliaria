import { Request, Response } from 'express';
import { ClientModel, Client } from '../models/client.model';

export const ClientController = {
  createClient: async (req: Request, res: Response) => {
    try {
      const newClient: Client = req.body;
      const client = await ClientModel.create(newClient);
      res.status(201).json(client);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  },

  getAllClients: async (req: Request, res: Response) => {
    try {
      const clients = await ClientModel.findAll();
      res.status(200).json(clients);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  },

  getClientById: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const client = await ClientModel.findById(Number(id));
      if (client) {
        res.status(200).json(client);
      } else {
        res.status(404).json({ message: 'Client not found' });
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  },

  updateClient: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updatedClientData: Partial<Client> = req.body;
      const success = await ClientModel.update(Number(id), updatedClientData);
      if (success) {
        res.status(200).json({ message: 'Client updated successfully' });
      } else {
        res.status(404).json({ message: 'Client not found or no changes made' });
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  },

  deleteClient: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const success = await ClientModel.delete(Number(id));
      if (success) {
        res.status(200).json({ message: 'Client deleted successfully' });
      } else {
        res.status(404).json({ message: 'Client not found' });
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  },
};
