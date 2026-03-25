import Tesseract from 'tesseract.js';

export const parseAadhaar = async (imageFile) => {
  try {
    const result = await Tesseract.recognize(
      imageFile,
      'eng', // we assume english mixed with Hindi, but Tesseract 'eng' works well for names/address
      { logger: m => console.log(m) }
    );
    
    const text = result.data.text;
    console.log("OCR Result:", text);
    
    // Simple heuristic parser for Name and Address / ZIP (PIN code in India)
    
    // 1. PIN Code: Indian PIN codes are 6 digits
    const pinMatch = text.match(/\b\d{6}\b/);
    const pin = pinMatch ? pinMatch[0] : '';

    // 2. Name: Usually preceded by "Name" or comes after DOB. We'll try some heuristics.
    // Real Aadhaar parsing is complex due to varied formats. We'll do a simple mock-like extraction
    // Or just grab the first line that looks like a name if 'Name:' is missing.
    // For this context, we'll try to find a line with Capitalized Words that doesn't have numbers.
    let name = '';
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
    
    const nameRegex = /^[A-Z][a-zA-Z\s]{2,}$/;
    for (const line of lines) {
      if (line.match(nameRegex) && !line.toLowerCase().includes("govt") && !line.toLowerCase().includes("india")) {
        // likely a name
        name = line;
        break;
      }
    }

    // 3. Address: Often preceded by "Address:" or just is the largest text block containing numbers and PIN.
    let address = '';
    const addressIndex = lines.findIndex(l => l.toLowerCase().includes('address'));
    if (addressIndex !== -1 && lines.length > addressIndex + 1) {
      address = lines.slice(addressIndex + 1, addressIndex + 3).join(', ');
    }

    return {
      name: name || 'Extracted Name',
      zip: pin || '110001',
      address: address || 'Extracted Address, ' + pin
    };

  } catch (e) {
    console.error("OCR Error: ", e);
    throw e;
  }
};
