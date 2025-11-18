import { v } from "convex/values";
import { api, internal } from "./_generated/api";
import { internalAction, mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const sendMessage = mutation({
    args: {
        user: v.string(),
        body: v.string(),
    },
    handler: async (ctx, args) => {
        console.log("Running TS on the server!!")

        await ctx.db.insert("messages", {
            user: args.user,
            body: args.body,
        })

        if (args.body.startsWith("/wiki")) {
            const topic = args.body.split(" ")[1]

            await ctx.scheduler.runAfter(0, internal.chat.getWikipediaSummary, {
                topic: topic,
            })
            console.log("Scheduled the function!! Continuing...")
        }
        // throw new Error("surprise!!")
    },
})

export const getMessages = query({
    args: {},
    handler: async (ctx, args) => {
        // console.log("Getting the messages from the server!!")
        const userId = await getAuthUserId(ctx)

        if (userId) {
            console.log("THE USER ACCESSING THIS IS: "+ userId)
        } else {
            console.log("UNSIGNED USER ALERT")
            return []
        }

        const messages = await ctx.db.query("messages").order("desc").take(50)
        return messages.reverse()
    }
})

export const getWikipediaSummary = internalAction({
    args: {
        topic: v.string()
    },
    handler: async (ctx, args) => {
        console.log("Action called!!!")
        const response = await fetch(
            "https://en.wikipedia.org/w/api.php?format=json&action=query&prop=extracts&exintro&explaintext&redirects=1&titles=" +
            args.topic,
        );

        const summary = getSummaryFromJSON(await response.json())
        await ctx.scheduler.runAfter(0, api.chat.sendMessage, {
            user: "Wikipedia",
            body: summary,
        })
    }
})

function getSummaryFromJSON(data: any) {
  const firstPageId = Object.keys(data.query.pages)[0];
  return data.query.pages[firstPageId].extract;
}
