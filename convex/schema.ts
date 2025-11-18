import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";


export default defineSchema({
    ...authTables,
    users: defineTable({
        name: v.optional(v.string()),
        image: v.optional(v.string()),
        email: v.optional(v.string()),
        emailVerificationTime: v.optional(v.number()),
        phone: v.optional(v.string()),
        phoneVerificationTime: v.optional(v.number()),
        isAnonymous: v.optional(v.boolean()),

        
        githubId: v.optional(v.string())
    })
        .index("email", ["email"])
        .index("phone", ["phone"]),
    messages: defineTable({
        user: v.string(),
        body: v.string(),
    })
}, {
    schemaValidation: true, // whether to validate schema at RUNTIME
    strictTableNameTypes: true, // whether to enforce manipulating defined tables only
})