/**
 * Forensic Report Exporter Utility
 * Uses the browser's native print engine with custom @media print rules
 * to generate a clean, professional, corporate-ready digital forensic PDF summary.
 */
export const exportPdfReport = (fileName) => {
  const originalTitle = document.title;
  
  // Generate a clean filename for the PDF download
  const cleanName = fileName.replace(/[^a-zA-Z0-9]/g, '_');
  document.title = `ForensiScan_Forensic_Report_${cleanName}`;
  
  // Trigger the print dialogue
  window.print();
  
  // Restore the original browser tab title
  setTimeout(() => {
    document.title = originalTitle;
  }, 1000);
};
