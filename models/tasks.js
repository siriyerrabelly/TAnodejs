import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },

    description: {
      type: String,
      required: true
    },

    // ✅ ALWAYS STORE USER ID AS STRING (SAFE OPTION)
    assignedto: {
    type: Number,
    required: true
},

createdby: {
    type: Number,
    required: true
},

    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH"],
      default: "MEDIUM"
    },

    status: {
      type: String,
      enum: ["TODO", "IN_PROGRESS", "COMPLETED"],
      default: "TODO"
    },

    deadline: {
      type: String,
      required: true
    },

    vector: {
      type: [Number]
    }
  },
  {
    timestamps: {
      createdAt: "createdat",
      updatedAt: "updatedat"
    }
  }
);

const Tasks = mongoose.model("Tasks", taskSchema, "tasks");

export default Tasks;