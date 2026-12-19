const express = require('express');
const cors = require('cors');
const initializeDatabase = require('./db');
const createCategoriesModel = require('./models/categories');
const createCategoriesController = require('./controllers/categories');
const createTransactionsModel = require('./models/transactions');
const createTransactionsController = require('./controllers/transactions');

function startServer() {
    const app = express();
    const port = 3001;
    const db = initializeDatabase();
    const categoriesModel = createCategoriesModel(db);
    const categoriesController = createCategoriesController(categoriesModel);
    const transactionsModel = createTransactionsModel(db);
    const transactionsController = createTransactionsController(transactionsModel, categoriesModel);
    
    app.use(cors());
    app.use(express.json());
    app.get('/categories', categoriesController.getCategories);
    app.post('/categories', categoriesController.createCategory);
    app.post('/transactions', transactionsController.createTransaction);
    app.get('/transactions', transactionsController.getTransactions);
    app.put('/transactions/:id', transactionsController.updateTransaction);
    app.delete('/transactions/:id', transactionsController.deleteTransaction);
    app.get('/api/transactions/:id', transactionsController.getTransactionbyid);

    app.listen(port).once('listening', () => {
        console.log(`Сервер запущен на http://localhost:${port}`);
    });
}

startServer();