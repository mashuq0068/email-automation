const processDelay = async (delayData) => {
  return new Promise((resolve) => {
    if (delayData.type === 'relative') {
      const { value, unit } = delayData;
      let delayMs = 0;
      
      switch(unit) {
        case 'minutes':
          delayMs = value * 60 * 1000;
          break;
        case 'hours':
          delayMs = value * 60 * 60 * 1000;
          break;
        case 'days':
          delayMs = value * 24 * 60 * 60 * 1000;
          break;
      }
      
      console.log(`Waiting for ${value} ${unit}...`);
      setTimeout(resolve, delayMs);
    } else if (delayData.type === 'specific') {
      const targetDate = new Date(delayData.datetime);
      const now = new Date();
      const delayMs = Math.max(0, targetDate - now);
      
      console.log(`Waiting until ${targetDate}...`);
      setTimeout(resolve, delayMs);
    } else {
      resolve();
    }
  });
};
export default processDelay;