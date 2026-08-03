const Item = require('../models/Item');
const Notification = require('../models/Notification');

// Calculate distance in KM using Haversine formula
function calculateDistance(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 9999;
  const R = 6371; // Radius of the Earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Calculate text similarity ratio (0 to 1) based on word overlap
function calculateTextSimilarity(str1, str2) {
  if (!str1 || !str2) return 0;
  const words1 = str1.toLowerCase().replace(/[^\w\s]/gi, '').split(/\s+/).filter(Boolean);
  const words2 = str2.toLowerCase().replace(/[^\w\s]/gi, '').split(/\s+/).filter(Boolean);

  if (words1.length === 0 || words2.length === 0) return 0;

  const set2 = new Set(words2);
  const intersection = words1.filter((word) => set2.has(word));
  const union = new Set([...words1, ...words2]);

  return intersection.length / union.size;
}

/**
 * Runs smart match engine for a target item
 * @param {Object} targetItem - Mongoose document or plain object of item
 * @param {Object} io - Socket.io instance for real-time alerts
 */
async function runAutoMatch(targetItem, io = null) {
  try {
    const oppositeType = targetItem.type === 'lost' ? 'found' : 'lost';

    // Find active opposite items
    const candidateItems = await Item.find({
      type: oppositeType,
      status: { $in: ['reported', 'matched'] },
      _id: { $ne: targetItem._id },
    }).populate('reportedBy', 'name email');

    const matches = [];

    for (const candidate of candidateItems) {
      let score = 0;

      // 1. Category check (+40 points)
      if (candidate.category.toLowerCase() === targetItem.category.toLowerCase()) {
        score += 40;
      }

      // 2. Title & Description similarity (up to +35 points)
      const titleSim = calculateTextSimilarity(targetItem.title, candidate.title);
      const descSim = calculateTextSimilarity(targetItem.description, candidate.description);
      score += Math.round(titleSim * 25 + descSim * 10);

      // 3. Tag overlap (up to +15 points)
      const targetTags = targetItem.tags || [];
      const candidateTags = candidate.tags || [];
      if (targetTags.length > 0 && candidateTags.length > 0) {
        const overlap = targetTags.filter((t) => candidateTags.includes(t));
        score += Math.min(15, overlap.length * 5);
      }

      // 4. Geographic proximity (up to +20 points)
      if (targetItem.location?.lat && candidate.location?.lat) {
        const distKm = calculateDistance(
          targetItem.location.lat,
          targetItem.location.lng,
          candidate.location.lat,
          candidate.location.lng
        );
        if (distKm <= 2) score += 20;
        else if (distKm <= 5) score += 15;
        else if (distKm <= 15) score += 10;
        else if (distKm <= 50) score += 5;
      }

      if (score >= 45) {
        matches.push({ candidate, score });
      }
    }

    // Sort by highest similarity score
    matches.sort((a, b) => b.score - a.score);

    if (matches.length > 0) {
      // Update target item matchedItems
      await Item.findByIdAndUpdate(targetItem._id, {
        status: 'matched',
        $set: {
          matchedItems: matches.map((m) => ({ item: m.candidate._id, score: m.score })),
        },
      });

      // Send notifications for top matches
      for (const m of matches.slice(0, 3)) {
        const otherUser = m.candidate.reportedBy;
        const targetUser = targetItem.reportedBy;

        // Update candidate matched list
        await Item.findByIdAndUpdate(m.candidate._id, {
          status: 'matched',
          $addToSet: { matchedItems: { item: targetItem._id, score: m.score } },
        });

        // Notify target item poster
        const notif1 = await Notification.create({
          user: targetUser._id || targetUser,
          sender: otherUser._id || otherUser,
          type: 'match_found',
          title: '⚡ Potential Item Match Discovered!',
          message: `A potential match (${m.score}% similarity) "${m.candidate.title}" was reported nearby.`,
          relatedItem: m.candidate._id,
        });

        // Notify candidate item poster
        const notif2 = await Notification.create({
          user: otherUser._id || otherUser,
          sender: targetUser._id || targetUser,
          type: 'match_found',
          title: '⚡ Potential Item Match Discovered!',
          message: `A new report "${targetItem.title}" matches your ${m.candidate.type} item!`,
          relatedItem: targetItem._id,
        });

        // Socket.io real-time push
        if (io) {
          io.to(`user_${targetUser._id || targetUser}`).emit('notification', notif1);
          io.to(`user_${otherUser._id || otherUser}`).emit('notification', notif2);
        }
      }
    }

    return matches;
  } catch (error) {
    console.error('Match Engine Error:', error);
    return [];
  }
}

module.exports = { runAutoMatch, calculateDistance, calculateTextSimilarity };
