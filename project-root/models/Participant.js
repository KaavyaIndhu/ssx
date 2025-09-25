const mongoose = require("mongoose");

// VIT member schema
const vitMemberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  regno: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  hostel_category: { type: String }, // optional
  hostel_block: { type: String },    // optional
});

// External member schema
const externalMemberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
});

const participantSchema = new mongoose.Schema({
  affiliateType: {
    type: String,
    enum: ["VIT", "External"],
    required: true,
  },
  teamSize: { type: Number, required: true },

  leader: {
    vit: vitMemberSchema,
    external: externalMemberSchema,
  },

  members: {
    vit: [vitMemberSchema],
    external: [externalMemberSchema],
  },

  teamName: { type: String, required: true },
});

module.exports = mongoose.model("Participant", participantSchema);
