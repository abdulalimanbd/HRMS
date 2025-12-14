const express = require('express');
const router = express.Router();
const payrollController = require('../controllers/payroll.controller');

// ==========================
// 1. SALARY COMPONENTS (Settings)
// ==========================
router.get('/components', payrollController.getComponents);
router.post('/components', payrollController.createComponent);
router.put('/components/:id', payrollController.updateComponent);
router.delete('/components/:id', payrollController.deleteComponent);

// ==========================
// 2. SALARY STRUCTURE (Employee Setup)
// ==========================
router.get('/salaries', payrollController.getAllSalaries); // List
router.get('/salary/:id', payrollController.getEmployeeSalary); // Single
router.post('/salary', payrollController.setSalary); // Create/Update

// ==========================
// 3. LOAN & ADVANCE MANAGEMENT
// ==========================
router.get('/loans', payrollController.getAllLoans); // <--- এই লাইনটি মিসিং ছিল হতে পারে
router.post('/advance', payrollController.addAdvance); // New Entry
router.put('/loans/:id', payrollController.updateLoan); // Edit
router.delete('/loans/:id', payrollController.deleteLoan); // Delete

// ==========================
// 4. PAYRUN GENERATION & HISTORY
// ==========================
router.post('/generate', payrollController.generatePayrun); // Generate Logic
router.get('/history', payrollController.getAllPayruns); // List of Months
router.get('/history/:id', payrollController.getPayrunDetails); // Single Sheet View
router.delete('/:id', payrollController.deletePayrun); // Delete Payrun
router.put('/:id/status', payrollController.updatePayrunStatus); // Mark as Paid

// ==========================
// 5. PAYSLIP (Single View)
// ==========================
router.get('/item/:id', payrollController.getPayslip);

module.exports = router;