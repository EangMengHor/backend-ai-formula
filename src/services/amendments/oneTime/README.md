there are some scripts that are used to create this amendment module
1. create-IRS-supporting-document-structure.js : this is used to create supporting document association
2. downloadIrsDocs.js : this is used to download all amendment document
3. generateLegalFormTemplate.mjs : this is used to extract the data from irs from using OCR and image snapshot
4. IRS script : it merge the scrip 1's data with script 2 (part where we scrape the irs website only)