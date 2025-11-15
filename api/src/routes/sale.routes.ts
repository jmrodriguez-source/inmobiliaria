import { Router } from 'express';
import { SaleController } from '../controllers/sale.controller';

const router = Router();

router.post('/', SaleController.createSale);
router.get('/', SaleController.getAllSales);
router.get('/:id', SaleController.getSaleById);
router.post('/:id/payments', SaleController.recordMonthlyPayment);
router.get('/:id/payments', SaleController.getMonthlyPaymentsBySaleId);

export default router;
