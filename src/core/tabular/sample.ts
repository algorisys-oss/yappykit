/**
 * The table behind every CSV tool's "Try sample data" button. Small, and
 * untidy on purpose: a repeated order, a blank row, a column with nothing in
 * it, stray spaces, a missing region and price, and a quantity typed as "n/a",
 * so each tool has something to find.
 */
export const SAMPLE_ORDERS = {
  name: 'orders.csv',
  text: [
    'Order ID,Customer Name,Region,Product,Qty,Unit Price,Order Date,Notes',
    '1001,Asha Rao,North,Notebook,3,4.50,2024-01-05,',
    '1002,  Ravi  Kumar ,South,Pen,10,1.20,2024-01-06,',
    '1003,Meera Iyer,North,Backpack,1,32.00,2024-01-09,',
    '1004,Sam Lee,,Notebook,2,4.50,2024-01-12,',
    '1002,  Ravi  Kumar ,South,Pen,10,1.20,2024-01-06,',
    '1005,Priya Nair,East,Pen,25,1.20,2024-01-15,',
    ',,,,,,,',
    '1006,Tom Brown,West,Desk Lamp,1,,2024-01-18,',
    '1007,Asha Rao,North,Pen,5,1.20,2024-01-20,',
    '1008,Lena Fischer,East,Backpack,2,32.00,2024-01-22,',
    '1009,Omar Haddad,South,Notebook,n/a,4.50,2024-01-25,',
    '1010,Meera Iyer,North,Desk Lamp,1,18.00,2024-01-28,',
    '',
  ].join('\n'),
};
