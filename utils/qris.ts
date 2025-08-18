// utils/qris.ts

/**
 * Calculates the CRC16-CCITT-FALSE checksum for a given string.
 * This is required to validate the integrity of the QRIS data.
 * @param str The input string.
 * @returns A 4-character hexadecimal string representing the CRC checksum.
 */
export const crc16 = (str: string): string => {
  let crc = 0xFFFF;
  for (let c = 0; c < str.length; c++) {
    crc ^= str.charCodeAt(c) << 8;
    for (let i = 0; i < 8; i++) {
      if (crc & 0x8000) {
        crc = (crc << 1) ^ 0x1021;
      } else {
        crc = crc << 1;
      }
    }
  }
  const hex = (crc & 0xFFFF).toString(16).toUpperCase();
  return hex.padStart(4, '0');
};

/**
 * Extracts the merchant name (Tag 59) from a static QRIS string.
 * @param qrisData The full static QRIS string.
 * @returns The merchant's name or a default value if not found.
 */
export const parseMerchantName = (qrisData: string): string => {
    const tag = '59';
    const tagIndex = qrisData.indexOf(tag);
    if (tagIndex === -1) return 'Merchant';
    
    try {
        const lengthIndex = tagIndex + tag.length;
        const lengthStr = qrisData.substring(lengthIndex, lengthIndex + 2);
        const length = parseInt(lengthStr, 10);
    
        if (isNaN(length) || length <= 0) return 'Merchant';

        const valueIndex = lengthIndex + 2;
        return qrisData.substring(valueIndex, valueIndex + length).trim() || 'Merchant';
    } catch (e) {
        console.error("Failed to parse merchant name:", e);
        return 'Merchant';
    }
};

/**
 * Converts a static QRIS string into a dynamic one by embedding transaction details.
 * @param staticQris The original static QRIS string.
 * @param amount The payment amount.
 * @param orderId A unique identifier for the transaction.
 * @param expiresInMinutes The duration in minutes until the QR code expires.
 * @returns The generated dynamic QRIS string.
 */
export const generateDynamicQris = (
  staticQris: string,
  amount: string,
  orderId: string,
  expiresInMinutes: number
): string => {
  if (staticQris.length < 4) {
    throw new Error('Invalid static QRIS data.');
  }

  // 1. Remove the old CRC checksum and switch from static (11) to dynamic (12)
  const qrisWithoutCrc = staticQris.substring(0, staticQris.length - 4);
  const step1 = qrisWithoutCrc.replace("010211", "010212");
  
  // 2. Split the QRIS string to inject new tags before the merchant info
  const parts = step1.split("5802ID");
  if (parts.length !== 2) {
    throw new Error("QRIS data is not in the expected format (missing '5802ID').");
  }

  // 3. Create the amount tag (54)
  const amountStr = String(parseInt(amount, 10));
  const amountTag = "54" + String(amountStr.length).padStart(2, '0') + amountStr;

  // 4. Create the Order ID / Bill Number tag (62)
  const orderIdSubTag = "01" + String(orderId.length).padStart(2, '0') + orderId;
  const orderIdTag = "62" + String(orderIdSubTag.length).padStart(2, '0') + orderIdSubTag;

  // 5. Reassemble the payload with the new tags
  // The order of tags matters for some payment apps
  const payload = [parts[0], amountTag, "5802ID", parts[1], orderIdTag].join('');
  
  // 6. Calculate the new CRC checksum for the modified payload
  const finalCrc = crc16(payload);
  return payload + finalCrc;
};