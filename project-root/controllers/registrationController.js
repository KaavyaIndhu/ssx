const Participant = require("../models/Participant");
const hostelBlocks = require("../utils/hostelBlocks");

async function registerParticipant(req, res) {
  const { affiliateType, teamSize, leader, members, teamName } = req.body;

  try {
    // Basic validations
    if (!affiliateType || !["VIT", "External"].includes(affiliateType)) {
      return res.status(400).json({ error: "Invalid affiliateType, must be 'VIT' or 'External'" });
    }

    if (!teamSize || teamSize < 1) {
      return res.status(400).json({ error: "teamSize must be >=1" });
    }

    if (!teamName) {
      return res.status(400).json({ error: "teamName is required" });
    }

    // Validate leader info
    if (affiliateType === "VIT") {
      if (!leader?.vit?.name || !leader.vit.regno || !leader.vit.email || !leader.vit.phone) {
        return res.status(400).json({ error: "Leader info is incomplete for VIT" });
      }
      if (leader.vit.hostel_category && !hostelBlocks[leader.vit.hostel_category]?.includes(leader.vit.hostel_block)) {
        return res.status(400).json({ error: "Leader has invalid hostel block" });
      }
    } else {
      if (!leader?.external?.name || !leader.external.phone) {
        return res.status(400).json({ error: "Leader info is incomplete for External" });
      }
    }

    // Validate members if teamSize > 1
    let memberList = [];
    if (teamSize > 1) {
      if (affiliateType === "VIT") {
        memberList = members?.vit || [];
        if (memberList.length !== teamSize - 1) {
          return res.status(400).json({ error: `VIT team must have ${teamSize - 1} members` });
        }
        for (const m of memberList) {
          if (!m.name || !m.regno || !m.email || !m.phone) {
            return res.status(400).json({ error: "Each VIT member must have name, regno, email, and phone" });
          }
          if (m.hostel_category && !hostelBlocks[m.hostel_category]?.includes(m.hostel_block)) {
            return res.status(400).json({ error: `Member ${m.name} has invalid hostel block` });
          }
        }
      } else {
        memberList = members?.external || [];
        if (memberList.length !== teamSize - 1) {
          return res.status(400).json({ error: `External team must have ${teamSize - 1} members` });
        }
        for (const m of memberList) {
          if (!m.name || !m.phone) {
            return res.status(400).json({ error: "Each External member must have name and phone" });
          }
        }
      }
    }

    // Duplicate check
    const duplicateQuery = { $or: [] };

    if (affiliateType === "VIT") {
      duplicateQuery.$or.push(
        { "leader.vit.regno": leader.vit.regno },
        { "leader.vit.phone": leader.vit.phone }
      );
      memberList.forEach(m => {
        duplicateQuery.$or.push({ "members.vit.regno": m.regno });
        duplicateQuery.$or.push({ "members.vit.phone": m.phone });
      });
    } else {
      duplicateQuery.$or.push({ "leader.external.phone": leader.external.phone });
      memberList.forEach(m => duplicateQuery.$or.push({ "members.external.phone": m.phone }));
    }

    if (duplicateQuery.$or.length > 0) {
      const existing = await Participant.findOne(duplicateQuery);
      if (existing) {
        return res.status(400).json({ error: "Duplicate registration detected" });
      }
    }

    const participant = new Participant({ affiliateType, teamSize, leader, members, teamName });
    await participant.save();

    return res.status(201).json({ message: "Registration successful", id: participant._id });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
}

async function getParticipants(req, res) {
  const { affiliateType } = req.query;

  try {
    const query = {};
    if (affiliateType && ["VIT", "External"].includes(affiliateType)) {
      query.affiliateType = affiliateType;
    }

    const participants = await Participant.find(query).sort({ _id: -1 });
    return res.status(200).json(participants);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
}

module.exports = { registerParticipant, getParticipants };
