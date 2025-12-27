export const getUrgencyScore = (text: string): number => {
  const lowerText = text.toLowerCase();

  const highUrgencyKeywords = [
    'urgent', 'immediately', 'emergency', 'stolen', 'fraud', 'blocked',
    'locked', 'cannot login', 'cannot access', 'disburse', 'payout',
    'withdraw', 'help now', 'asap', 'dying', 'hospital', 'crisis'
  ];

  const mediumUrgencyKeywords = [
    'loan', 'approval', 'status', 'apply', 'application', 'credit',
    'limit', 'increase', 'repay', 'payment', 'interest', 'fee',
    'pending', 'waiting', 'how long', 'when will', 'approve'
  ];

  if (highUrgencyKeywords.some(keyword => lowerText.includes(keyword))) {
    return 2;
  }

  if (mediumUrgencyKeywords.some(keyword => lowerText.includes(keyword))) {
    return 1;
  }

  return 0;
};
