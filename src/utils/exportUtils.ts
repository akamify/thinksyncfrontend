// Export Utilities for CSV, JSON, and XLSX

import { CustomerProfile } from '@/data/customerData';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';

export interface ExportColumn {
  key: string;
  label: string;
  selected: boolean;
}

export const defaultExportColumns: ExportColumn[] = [
  { key: 'customer_id', label: 'Customer ID', selected: true },
  { key: 'full_name', label: 'Full Name', selected: true },
  { key: 'email', label: 'Email', selected: true },
  { key: 'phone_number', label: 'Phone Number', selected: true },
  { key: 'whatsapp_number', label: 'WhatsApp Number', selected: true },
  { key: 'shipping_address', label: 'Shipping Address', selected: true },
  { key: 'city', label: 'City', selected: true },
  { key: 'state', label: 'State', selected: true },
  { key: 'pincode', label: 'Pincode', selected: true },
  { key: 'total_orders', label: 'Total Orders', selected: true },
  { key: 'total_spent', label: 'Total Spent', selected: true },
  { key: 'last_order_date', label: 'Last Order Date', selected: true },
  { key: 'rfm_segment', label: 'RFM Segment', selected: true },
  { key: 'customer_ltv', label: 'Customer LTV', selected: true },
  { key: 'tags', label: 'Tags', selected: true },
  { key: 'favorite_category', label: 'Favorite Category', selected: false },
  { key: 'churn_probability', label: 'Churn Probability', selected: false },
  { key: 'propensity_to_buy', label: 'Propensity to Buy', selected: false },
];

const formatCustomerForExport = (customer: CustomerProfile, selectedColumns: string[]) => {
  const row: any = {};
  
  selectedColumns.forEach(key => {
    switch (key) {
      case 'customer_id':
        row['Customer ID'] = customer.customer_id;
        break;
      case 'full_name':
        row['Full Name'] = customer.full_name;
        break;
      case 'email':
        row['Email'] = customer.email;
        break;
      case 'phone_number':
        row['Phone Number'] = customer.phone_number;
        break;
      case 'whatsapp_number':
        row['WhatsApp Number'] = customer.whatsapp_number;
        break;
      case 'shipping_address':
        row['Shipping Address'] = customer.addresses[0]?.address_line_1 || '';
        break;
      case 'city':
        row['City'] = customer.addresses[0]?.city || '';
        break;
      case 'state':
        row['State'] = customer.addresses[0]?.state || '';
        break;
      case 'pincode':
        row['Pincode'] = customer.addresses[0]?.pincode || '';
        break;
      case 'total_orders':
        row['Total Orders'] = customer.total_orders;
        break;
      case 'total_spent':
        row['Total Spent'] = customer.total_spent;
        break;
      case 'last_order_date':
        row['Last Order Date'] = customer.last_order_date;
        break;
      case 'rfm_segment':
        row['RFM Segment'] = customer.rfm_segment;
        break;
      case 'customer_ltv':
        row['Customer LTV'] = customer.customer_ltv;
        break;
      case 'tags':
        row['Tags'] = customer.customer_tags.join('|');
        break;
      case 'favorite_category':
        row['Favorite Category'] = customer.favorite_category;
        break;
      case 'churn_probability':
        row['Churn Probability'] = customer.churn_probability.toFixed(2);
        break;
      case 'propensity_to_buy':
        row['Propensity to Buy'] = customer.propensity_to_buy.toFixed(2);
        break;
    }
  });
  
  return row;
};

export const exportToCSV = (
  customers: CustomerProfile[],
  selectedColumns: string[],
  filename: string
) => {
  const data = customers.map(c => formatCustomerForExport(c, selectedColumns));
  const csv = Papa.unparse(data);
  
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}.csv`;
  link.click();
};

export const exportToJSON = (
  customers: CustomerProfile[],
  selectedColumns: string[],
  filename: string
) => {
  const data = customers.map(c => formatCustomerForExport(c, selectedColumns));
  const json = JSON.stringify(data, null, 2);
  
  const blob = new Blob([json], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}.json`;
  link.click();
};

export const exportToXLSX = (
  customers: CustomerProfile[],
  selectedColumns: string[],
  filename: string
) => {
  const data = customers.map(c => formatCustomerForExport(c, selectedColumns));
  
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Customers');
  
  XLSX.writeFile(workbook, `${filename}.xlsx`);
};

export const generateExportFilename = (filterName: string, count: number): string => {
  const date = new Date().toISOString().split('T')[0].replace(/-/g, '');
  return `customers_export_${filterName}_${date}_${count}`;
};
