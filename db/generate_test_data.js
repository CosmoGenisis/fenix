/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('fs');

const categories = ['Groceries', 'Transportation', 'Clothing', 'Healthcare', 'Entertainment', 'Food', 'Bills', 'Subscriptions', 'Electronics', 'Investment', 'Savings'];
const merchants = {
  'Groceries': ['Reliance Fresh', 'DMart', 'More Supermarket', 'Easyday', 'Big Bazaar', 'Walmart', 'Nature Mart'],
  'Transportation': ['Rapido', 'Metro Card', 'Auto Rickshaw', 'Ola', 'Uber', 'Petrol Pump'],
  'Clothing': ['Zara', 'Levis', 'H&M', 'Uniqlo', 'Lifestyle'],
  'Healthcare': ['MedPlus', 'City Hospital', 'Apollo Pharmacy', 'Dental Clinic'],
  'Entertainment': ['Amazon Prime', 'PVR Cinemas', 'Netflix', 'Movie Theater', 'Spotify', 'BookMyShow'],
  'Food': ['Pizza Hut', 'Barbeque Nation', 'Wow Momo', 'Haldiram', 'CCD', 'Burger King', 'McDonalds', 'KFC', 'Zomato'],
  'Bills': ['Gas Agency', 'Electricity Board', 'Broadband', 'Water Bill', 'Internet Bill'],
  'Subscriptions': ['Hotstar', 'Gaana', 'YouTube Premium', 'Disney Plus'],
  'Electronics': ['Croma', 'Reliance Digital', 'Apple Store', 'Flipkart', 'Amazon'],
  'Investment': ['Stocks', 'Mutual Fund', 'Crypto', 'Gold'],
  'Savings': ['Recurring Deposit', 'Bank Transfer', 'Fixed Deposit']
};

function generateCSV(month, year, count) {
  let rows = [['Date', 'Amount', 'Category', 'Type', 'Merchant']];
  // Standard Income
  rows.push([`${year}-${month}-15`, '3500.00', 'Salary', 'INCOME', 'Tech Corp']);
  rows.push([`${year}-${month}-21`, '800.00', 'Side Income', 'INCOME', 'Fiverr']);
  
  for (let i = 0; i < count; i++) {
    const day = Math.floor(Math.random() * 28) + 1;
    const date = `${year}-${month}-${day < 10 ? '0' + day : day}`;
    const category = categories[Math.floor(Math.random() * categories.length)];
    const merchantList = merchants[category] || ['General Store'];
    const merchant = merchantList[Math.floor(Math.random() * merchantList.length)];
    const amount = (Math.random() * 401 + 10).toFixed(2);
    rows.push([date, amount, category, 'EXPENSE', merchant]);
  }
  return rows.map(r => r.join(',')).join('\n');
}

fs.writeFileSync('test_dataset_a.csv', generateCSV('11', '2023', 95));
fs.writeFileSync('test_dataset_b.csv', generateCSV('10', '2023', 95));
console.log('Datasets expanded successfully!');
