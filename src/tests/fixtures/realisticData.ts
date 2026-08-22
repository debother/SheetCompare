/**
 * Realistic test fixtures representing actual enterprise & team workflows.
 */

// Dataset 1: E-Commerce Inventory & Price Catalog (CSV)
export const ecommerceCatalogA = `sku,title,category,price,stock,status
SKU-1001,Wireless Noise-Canceling Headphones,Electronics,149.99,45,In Stock
SKU-1002,Ergonomic Mechanical Keyboard,Accessories,89.50,12,In Stock
SKU-1003,Ultra-Wide Gaming Monitor 34",Electronics,499.00,8,In Stock
SKU-1004,USB-C Multi-Port Hub,Accessories,34.99,120,In Stock
SKU-1005,Bluetooth Travel Mouse,Accessories,24.99,65,In Stock
SKU-1006,Stand-Up Desk Mat,Office,45.00,0,Out of Stock
SKU-1007,Aluminium Laptop Stand,Office,39.99,18,In Stock
SKU-1008,Braided USB-C Cable 2m,Cables,12.99,300,In Stock
SKU-1009,Discontinued WebCam 720p,Electronics,19.99,2,Discontinued`;

export const ecommerceCatalogB = `sku,title,category,price,stock,status
SKU-1001,Wireless Noise-Canceling Headphones,Electronics,129.99,30,In Stock
SKU-1002,Ergonomic Mechanical Keyboard v2,Accessories,99.50,25,In Stock
SKU-1003,Ultra-Wide Gaming Monitor 34",Electronics,479.00,5,Low Stock
SKU-1004,USB-C Multi-Port Hub,Accessories,34.99,115,In Stock
SKU-1005,Bluetooth Travel Mouse,Accessories,24.99,65,In Stock
SKU-1007,Aluminium Laptop Stand Pro,Office,44.99,14,In Stock
SKU-1008,Braided USB-C Cable 2m,Cables,12.99,280,In Stock
SKU-1010,4K HDR Streaming Camera,Electronics,119.00,50,New Arrival
SKU-1011,Dual Monitor Arm,Office,69.99,40,New Arrival`;

// Dataset 2: HR & Employee Directory (CSV)
export const hrDirectoryA = `emp_id,full_name,title,department,location,salary
E-201,Alice Johnson,Senior Software Engineer,Engineering,Berlin,85000
E-202,Bob Smith,Product Marketing Manager,Marketing,London,72000
E-203,Carla Gomez,People Operations Specialist,HR,Madrid,48000
E-204,David Müller,Lead Data Scientist,Analytics,Munich,94000
E-205,Elena Rostova,UX Researcher,Design,Berlin,65000
E-206,Felix Dubois,Financial Analyst,Finance,Paris,58000`;

export const hrDirectoryB = `emp_id,full_name,title,department,location,salary
E-201,Alice Johnson,Staff Software Engineer,Engineering,Berlin,96000
E-202,Bob Smith,Director of Product Marketing,Marketing,London,88000
E-203,Carla Gomez,People Operations Lead,HR,Madrid,56000
E-204,David Müller,Lead Data Scientist,Analytics,Zurich,105000
E-206,Felix Dubois,Senior Financial Analyst,Finance,Paris,64000
E-207,Grace Hopper,Security Architect,Engineering,Remote,110000`;

// Dataset 3: Financial Transaction Ledger (TSV)
export const financeLedgerA = `tx_id\taccount\tcounterparty\tamount\tcurrency\tstatus\tnote
TX-901\tACC-DE-44\tStripe Payments\t-1250.00\tEUR\tSettled\tMonthly SaaS billing
TX-902\tACC-DE-44\tAWS Cloud Services\t-4890.50\tEUR\tSettled\tInfrastructure usage
TX-903\tACC-DE-44\tClient Acme Corp\t15000.00\tEUR\tPending\tMilestone 1 invoice
TX-904\tACC-DE-44\tGoogle Workspace\t-240.00\tEUR\tSettled\tEmail licenses
TX-905\tACC-DE-44\tOffice Supplies GmbH\t-349.90\tEUR\tSettled\tChairs and desk supplies`;

export const financeLedgerB = `tx_id\taccount\tcounterparty\tamount\tcurrency\tstatus\tnote
TX-901\tACC-DE-44\tStripe Payments\t-1250.00\tEUR\tSettled\tMonthly SaaS billing
TX-902\tACC-DE-44\tAWS Cloud Services\t-5120.00\tEUR\tSettled\tInfrastructure usage adjusted
TX-903\tACC-DE-44\tClient Acme Corp\t15000.00\tEUR\tCleared\tMilestone 1 invoice paid
TX-904\tACC-DE-44\tGoogle Workspace\t-240.00\tEUR\tSettled\tEmail licenses
TX-906\tACC-DE-44\tConsulting Partners Ltd\t-7500.00\tEUR\tProcessing\tQ3 Advisory fee`;
