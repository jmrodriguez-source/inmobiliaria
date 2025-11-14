import { Request, Response } from 'express';
import { SaleModel, Sale } from '../models/sale.model';
import { MonthlyPaymentModel, MonthlyPayment } from '../models/monthlyPayment.model';

export const SaleController = {
  createSale: async (req: Request, res: Response) => {
    try {
      const newSale: Sale = req.body;
      const sale = await SaleModel.create(newSale);
      res.status(201).json(sale);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  },

  getAllSales: async (req: Request, res: Response) => {
    try {
      const sales = await SaleModel.findAll();
      res.status(200).json(sales);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  },

  getSaleById: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const sale = await SaleModel.findById(Number(id));
      if (sale) {
        res.status(200).json(sale);
      } else {
        res.status(404).json({ message: 'Sale not found' });
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  },

  recordMonthlyPayment: async (req: Request, res: Response) => {
    try {
      const { id } = req.params; // Sale ID
      const { amount, paymentDate } = req.body; // Extract paymentDate
      const newPayment: MonthlyPayment = { saleId: Number(id), amount: Number(amount), paymentDate: paymentDate };
      const payment = await MonthlyPaymentModel.create(newPayment);
      res.status(201).json(payment);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  },

  getMonthlyPaymentsBySaleId: async (req: Request, res: Response) => {
    try {
      const { id } = req.params; // Sale ID
      const payments = await MonthlyPaymentModel.findBySaleId(Number(id));
      res.status(200).json(payments);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  },
};
