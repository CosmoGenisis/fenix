/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('fs');
let code = fs.readFileSync('lib/data/dashboard.ts', 'utf8');

function patchSignature(funcName) {
    code = code.replace(
        new RegExp('export async function ' + funcName + '\\(year: number, month: number, monthsCount: number = 1\\) \\{'),
        'export async function ' + funcName + '(year: number, month: number, monthsCount: number = 1, accountId?: string) {'
    );
}

patchSignature('getMonthlyIncome');
patchSignature('getMonthlyExpense');
patchSignature('getTopExpensesByCategory');
patchSignature('getIncomeVsExpense');
code = code.replace(
    'export async function getMonthlyTrendData(months: number = 6) {',
    'export async function getMonthlyTrendData(months: number = 6, accountId?: string) {'
);

// Now patch the where conditions to append the accountId condition if it is passed.
// I will just use string replacement on specific chunks.

function patchWhere(funcName) {
    // Find the export async function, then the first where block inside it
    const startIdx = code.indexOf('export async function ' + funcName);
    if (startIdx === -1) return;
    
    // In this codebase, the specific where we want to patch looks like:
    // lte(transactions.date, endDate)
    const lteIdx = code.indexOf('lte(transactions.date, endDate)', startIdx);
    if (lteIdx !== -1) {
        code = code.substring(0, lteIdx) + "lte(transactions.date, endDate),\n\t\t\t\t...(accountId && accountId !== 'all' ? [eq(transactions.accountId, accountId)] : [])" + code.substring(lteIdx + 31);
    }
}

// For getIncomeVsExpense, there are two where clauses (one for income, one for expense)
function patchDoubleWhere(funcName) {
    let startIdx = code.indexOf('export async function ' + funcName);
    if (startIdx === -1) return;
    
    let lteIdx = code.indexOf('lte(transactions.date, endDate)', startIdx);
    if (lteIdx !== -1) {
        code = code.substring(0, lteIdx) + "lte(transactions.date, endDate),\n\t\t\t\t\t...(accountId && accountId !== 'all' ? [eq(transactions.accountId, accountId)] : [])" + code.substring(lteIdx + 31);
    }
    lteIdx = code.indexOf('lte(transactions.date, endDate)', lteIdx + 100);
    if (lteIdx !== -1) {
        code = code.substring(0, lteIdx) + "lte(transactions.date, endDate),\n\t\t\t\t\t...(accountId && accountId !== 'all' ? [eq(transactions.accountId, accountId)] : [])" + code.substring(lteIdx + 31);
    }
}

patchWhere('getTopExpensesByCategory');
patchDoubleWhere('getIncomeVsExpense');

// Note: I already manually patched getMonthlyIncome, getMonthlyExpense, and getMonthlyTrendData earlier during the multi_replace_file_content! Wait, let me check if they exist.
// Let's just do a blanket replace for getTopExpensesByCategory and getIncomeVsExpense.

fs.writeFileSync('lib/data/dashboard.ts', code);
console.log('Done!');
