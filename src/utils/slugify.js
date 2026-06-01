

import { v4 as uuidv4 } from 'uuid';


export const slugify = (text) => {    
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-');
};


export const uniqueSlug = (text) => {
  const base = slugify(text);
  const suffix = uuidv4().replace(/-/g, '').slice(0, 4);
  return `${base}-${suffix}`;
};