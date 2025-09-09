export const shortAddress = (addr?: string, left = 6, right = 4) =>
  addr ? `${addr.slice(0, left)}...${addr.slice(-right)}` : '';