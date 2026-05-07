const { createClient } = require('@supabase/supabase-js');
const ws = require('ws');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY,
  {
    realtime: {
      transport: ws
    }
  }
);

const uploadGhanaCard = async (fileBuffer, fileName, mimeType) => {
  const filePath = `ghana-cards/${Date.now()}-${fileName}`;

  // Race the upload against a 20-second timeout
  const uploadPromise = supabase.storage
    .from('ghana-cards')
    .upload(filePath, fileBuffer, {
      contentType: mimeType,
      upsert: false
    });

  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('Upload timed out after 20 seconds')), 20000)
  );

  const { data, error } = await Promise.race([uploadPromise, timeoutPromise]);

  if (error) throw new Error(error.message);

  // Use getPublicUrl (no async call needed)
  const { data: urlData } = supabase.storage
    .from('ghana-cards')
    .getPublicUrl(filePath);

  return urlData.publicUrl;
};

const getSignedUrl = async (filePath) => {
  const { data, error } = await supabase.storage
    .from('ghana-cards')
    .createSignedUrl(filePath, 3600);

  if (error) throw new Error(error.message);
  return data.signedUrl;
};

module.exports = { uploadGhanaCard, getSignedUrl };