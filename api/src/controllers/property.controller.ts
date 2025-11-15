import { Request, Response } from 'express';
import { PropertyModel, Property } from '../models/property.model';

export const PropertyController = {
  createProperty: async (req: Request, res: Response) => {
    try {
      const newProperty: Property = req.body;
      const property = await PropertyModel.create(newProperty);
      res.status(201).json(property);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  },

  getAllProperties: async (req: Request, res: Response) => {
    try {
      const properties = await PropertyModel.findAll();
      res.status(200).json(properties);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  },

  getPropertyById: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const property = await PropertyModel.findById(Number(id));
      if (property) {
        res.status(200).json(property);
      } else {
        res.status(404).json({ message: 'Property not found' });
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  },

  updateProperty: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updatedPropertyData: Partial<Property> = req.body;
      const success = await PropertyModel.update(Number(id), updatedPropertyData);
      if (success) {
        res.status(200).json({ message: 'Property updated successfully' });
      } else {
        res.status(404).json({ message: 'Property not found or no changes made' });
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  },

  deleteProperty: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const success = await PropertyModel.delete(Number(id));
      if (success) {
        res.status(200).json({ message: 'Property deleted successfully' });
      } else {
        res.status(404).json({ message: 'Property not found' });
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  },
};
