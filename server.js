
import express from "express";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static("public"));

const ai = process.env.GEMINI_API_KEY
    ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
    : null;

// ============================================
// 1. CAMPUS FOUND ITEMS DATABASE
// ============================================

const foundItems = [
    {
        id: "FND-001",
        name: "Dark Blue Water Bottle",
        category: "Personal Items",
        description: "Dark blue insulated stainless steel water bottle",
        location: "Library",
        status: "Available",
        image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600",
        specifications: {
            color: "Dark Blue",
            material: "Stainless Steel",
            condition: "Good",
            identifyingFeatures: "Insulated body, screw cap",
            size: "750 ml",
            type: "Reusable bottle"
        },
        icon: "🧴"
    },
    {
        id: "FND-002",
        name: "Black Backpack",
        category: "Bags",
        description: "Black backpack with two compartments and front zipper",
        location: "Cafeteria",
        status: "Available",
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600",
        specifications: {
            color: "Black",
            material: "Fabric",
            condition: "Good",
            identifyingFeatures: "Two compartments, front zipper",
            size: "Medium",
            type: "College backpack"
        },
        icon: "🎒"
    },
    {
        id: "FND-003",
        name: "Student ID Card",
        category: "Documents",
        description: "University identity card with student photograph",
        location: "Computer Lab",
        status: "Available",
        specifications: {
            color: "White and Blue",
            material: "Plastic",
            condition: "Good",
            identifyingFeatures: "University logo and photograph",
            type: "Student identification"
        },
        icon: "🪪"
    },
    {
        id: "FND-004",
        name: "Wireless Earbuds Case",
        category: "Electronics",
        description: "White wireless earbuds charging case",
        location: "Seminar Hall",
        status: "Available",
        image: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=600",
        specifications: {
            color: "White",
            material: "Plastic",
            condition: "Good",
            identifyingFeatures: "Compact charging case",
            type: "Wireless audio accessory"
        },
        icon: "🎧"
    },
    {
        id: "FND-005",
        name: "Black Notebook",
        category: "Stationery",
        description: "Black spiral-bound college notebook",
        location: "Classroom Block",
        status: "Available",
        specifications: {
            color: "Black",
            material: "Paper",
            condition: "Used",
            identifyingFeatures: "Spiral binding, ruled pages",
            type: "College notebook"
        },
        icon: "📓"
    }
];

// ============================================
// 2. COMPLAINT REGISTRY
// ============================================

let complaints = [
    {
        id: "CMP-001",
        item: "Silver wristwatch",
        description: "Silver analog wristwatch with a black strap",
        category: "Accessories",
        location: "Sports Ground",
        status: "Open",
        date: "2026-12-06"
    },
    {
        id: "CMP-002",
        item: "Blue water bottle",
        description: "Dark blue reusable insulated water bottle",
        category: "Personal Items",
        location: "Library",
        status: "Possible Match Found",
        date: "2026-12-07"
    }
];

// ============================================
// 3. AVAILABLE ITEMS API
// ============================================

app.get("/api/items", (req, res) => {
    res.json(foundItems);
});

// ============================================
// 4. DETAILED ITEM PROFILE API
// ============================================

app.get("/api/items/:id", (req, res) => {

    const item = foundItems.find(
        item => item.id === req.params.id
    );

    if (!item) {
        return res.status(404).json({
            success: false,
            error: "Item not found."
        });
    }

    res.json(item);
});

// ============================================
// 5. COMPLAINT LIST API
// ============================================

app.get("/api/complaints", (req, res) => {
    res.json(complaints);
});

// ============================================
// 6. REGISTER COMPLAINT API
// ============================================

app.post("/api/complaints", (req, res) => {

    const { item, description, category, location } = req.body;

    if (
        typeof item !== "string" ||
        typeof description !== "string" ||
        !item.trim() ||
        !description.trim()
    ) {
        return res.status(400).json({
            success: false,
            error: "Item name and description are required."
        });
    }

    const nextNumber = Math.max(
        0,
        ...complaints.map(c =>
            Number(c.id.split("-")[1]) || 0
        )
    ) + 1;

    const complaint = {
        id: "CMP-" + String(nextNumber).padStart(3, "0"),
        item: item.trim(),
        description: description.trim(),
        category: category || "Other",
        location: location || "Not specified",
        status: "Open",
        date: new Date().toISOString().slice(0, 10)
    };

    complaints.unshift(complaint);

    res.json({
        success: true,
        complaint
    });
});

// ============================================
// 7. SMART INTELLIGENCE MATCHING ENGINE
// ============================================

const synonyms = {
    bottle: ["flask", "container", "water"],
    flask: ["bottle", "container"],
    bag: ["backpack", "schoolbag"],
    backpack: ["bag", "schoolbag"],
    earphones: ["earbuds", "headphones"],
    earbuds: ["earphones", "headphones"],
    headphones: ["earbuds", "earphones"],
    watch: ["wristwatch", "timepiece"],
    wristwatch: ["watch", "timepiece"],
    id: ["card", "identity"],
    identity: ["id", "identification"],
    card: ["identity", "id"],
    notebook: ["register", "notepad"],
    register: ["notebook"],
    blue: ["navy"],
    navy: ["blue"],
    dark: ["black", "navy"],
    black: ["dark"],
    white: ["light"]
};

const stopWords = new Set([
    "i", "my", "a", "an", "the", "is", "it",
    "was", "have", "had", "lost", "missing",
    "item", "please", "and", "with", "of",
    "in", "on", "at", "for", "this", "that",
    "some", "there", "its"
]);

function normalize(text) {
    return String(text)
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function smartMatching(lostItem) {

    const lostWords = normalize(lostItem)
        .split(" ")
        .filter(word =>
            word.length > 1 && !stopWords.has(word)
        );

    if (!lostWords.length) return [];

    const matches = foundItems.map(item => {

        const specs = item.specifications || {};

        const itemText = normalize([
            item.name,
            item.description,
            item.category,
            specs.color,
            specs.material,
            specs.condition,
            specs.identifyingFeatures,
            specs.type,
            specs.size
        ].join(" "));

        const itemWords = itemText.split(" ");
        const matchedWords = [];
        let score = 0;

        for (const word of lostWords) {

            if (itemWords.includes(word)) {
                score += 3;
                matchedWords.push(word);
            }

            else if (
                synonyms[word]?.some(s =>
                    itemWords.includes(s)
                )
            ) {
                score += 2;
                matchedWords.push(word);
            }

            else if (
                itemWords.some(s =>
                    s.length > 4 &&
                    (s.startsWith(word) || word.startsWith(s)) &&
                    Math.abs(s.length - word.length) <= 2
                )
            ) {
                score += 1;
                matchedWords.push(word);
            }
        }

        const percentage = matchedWords.length
            ? Math.min(
                98,
                Math.round(
                    matchedWords.length / lostWords.length * 100
                )
            )
            : 0;

        return {
            ...item,
            percentage,
            score,
            matchedWords
        };
    });

    return matches
        .filter(item =>
            item.score >= 2 && item.matchedWords.length > 0
        )
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);
}

// ============================================
// 8. GOOGLE GEMINI AI INTEGRATION
// ============================================

async function generateAIInsight(lostItem, matches) {

    if (!ai) {
        console.log("GEMINI DISABLED: API KEY NOT AVAILABLE");
        return null;
    }

    if (!matches.length) {
        console.log("NO LOCAL CANDIDATES TO ANALYSE.");
        return null;
    }

    const prompt = `
You are FINDIT, an intelligent campus lost-and-found assistant.

LOST ITEM DESCRIPTION:
${lostItem}

POSSIBLE FOUND ITEMS:
${JSON.stringify(
    matches.map(item => ({
        id: item.id,
        name: item.name,
        category: item.category,
        description: item.description,
        location: item.location,
        specifications: item.specifications
    }))
)}

YOUR TASK:
1. Analyse the lost item description.
2. Compare its colour, material, category and identifying features.
3. Explain which candidate is the strongest possible match.
4. Explain why it may match.
5. Mention important differences or missing information.
6. Never invent item details.
7. Never claim ownership is confirmed.
8. Recommend verifying ownership with campus staff.

Return a concise, professional analysis.
`;

    let timeout;

    try {

        console.log("================================");
        console.log("SENDING REQUEST TO GOOGLE GEMINI");
        console.log("================================");

        const response = await Promise.race([

            ai.models.generateContent({
                model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
                contents: prompt
            }),

            new Promise((_, reject) => {
                timeout = setTimeout(
                    () => reject(
                        new Error("Gemini request timed out after 20 seconds")
                    ),
                    20000
                );
            })

        ]);

        if (!response.text) {
            throw new Error("Gemini returned an empty response.");
        }

        console.log("================================");
        console.log("GEMINI API SUCCESSFULLY RESPONDED");
        console.log("AI GENERATED ANALYSIS:");
        console.log(response.text);
        console.log("================================");

        return response.text;

    } catch (error) {

        console.error("GEMINI API REQUEST FAILED");
        console.error("ERROR:", error.message);
        console.error("STATUS:", error.status || "Not provided");

        console.log("SWITCHING TO LOCAL INTELLIGENCE.");

        return null;

    } finally {

        clearTimeout(timeout);

    }
}

// ============================================
// 9. SMART MATCHING API
// ============================================

app.post("/api/match", async (req, res) => {

    console.log("\nMATCH REQUEST RECEIVED");

    try {

        const { lostItem } = req.body;

        if (
            typeof lostItem !== "string" ||
            !lostItem.trim()
        ) {
            return res.status(400).json({
                success: false,
                error: "Please describe your lost item."
            });
        }

        // FIRST: LOCAL MATCHING

        const matches = smartMatching(lostItem.trim());

        console.log(
            "LOCAL MATCHING COMPLETED:",
            matches.length,
            "possible matches"
        );

        // SECOND: GOOGLE GEMINI ANALYSIS

        const aiInsight = await generateAIInsight(
            lostItem.trim(),
            matches
        );

        const aiUsed = Boolean(aiInsight);

        const source = aiUsed
            ? "Google Gemini AI + FINDIT Smart Matching"
            : "FINDIT Local Intelligence";

        // THIRD: RETURN STRUCTURED RESULTS

        return res.json({

            success: true,

            result: matches,

            count: matches.length,

            source,

            aiUsed,

            aiInsight: aiInsight ||
                (
                    matches.length
                        ? "FINDIT identified possible matches using local description and specification comparison. Verify ownership before collection."
                        : "No close matches were found in the campus database. Try adding more identifying details."
                )

        });

    } catch (error) {

        console.error("MATCHING ERROR:", error);

        return res.status(500).json({
            success: false,
            error: "Matching failed. Please try again."
        });

    }
});

// ============================================
// 10. SMART RECOVERY ASSISTANT
// ============================================

app.get("/api/recovery/:id", (req, res) => {

    const item = foundItems.find(
        item => item.id === req.params.id
    );

    if (!item) {
        return res.status(404).json({
            success: false,
            error: "Item not found."
        });
    }

    res.json({

        success: true,

        item: item.name,

        location: item.location,

        status: item.status,

        recoverySteps: [
            `Visit the ${item.location} campus location.`,
            "Contact the authorized campus staff.",
            "Provide the item's reference ID.",
            "Verify its identifying specifications.",
            "Confirm ownership before collecting it."
        ],

        reminder:
            "A possible match is not proof of ownership. Verify the item before collection."

    });
});

// ============================================
// 11. DASHBOARD STATISTICS
// ============================================

app.get("/api/stats", (req, res) => {

    res.json({

        availableItems: foundItems.filter(
            item => item.status === "Available"
        ).length,

        totalComplaints: complaints.length,

        openComplaints: complaints.filter(
            complaint => complaint.status === "Open"
        ).length,

        possibleMatches: complaints.filter(
            complaint =>
                complaint.status === "Possible Match Found"
        ).length

    });

});

// ============================================
// 12. GEMINI CONNECTION STATUS
// ============================================

app.get("/api/health", (req, res) => {

    res.json({
        server: "online",
        geminiConfigured: Boolean(ai),
        matchingEngine: "online",
        fallback: "enabled"
    });

});

// ============================================
// 13. START FINDIT SERVER
// ============================================

app.listen(PORT, () => {

    console.log("==================================");
    console.log("    FINDIT CAMPUS INTELLIGENCE");
    console.log("==================================");

    console.log(`SERVER: http://localhost:${PORT}`);

    console.log("Complaint Registry: ENABLED");
    console.log("Smart Matching: ENABLED");
    console.log("Item Profiles: ENABLED");
    console.log("Smart Recovery: ENABLED");

    console.log(
        "Gemini Integration:",
        ai ? "CONFIGURED" : "DISABLED"
    );

    console.log("Local Fallback: ENABLED");

    console.log("==================================");

});
