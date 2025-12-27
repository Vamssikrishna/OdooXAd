// Utility function to clean data before saving to MongoDB
// Converts empty strings to null/undefined for ObjectId fields

const cleanObjectIdFields = (data, objectIdFields = []) => {
  const cleaned = { ...data };
  
  objectIdFields.forEach(field => {
    if (cleaned[field] === '' || cleaned[field] === null) {
      cleaned[field] = undefined;
    }
  });
  
  return cleaned;
};

module.exports = { cleanObjectIdFields };

