const ideas = require('../model/idea_model');
const OpenAI = require('openai');
const dotenv = require('dotenv');
const { getAuth } = require("@clerk/express");

dotenv.config();

const client = new OpenAI({
baseURL: "https://router.huggingface.co/v1",
apiKey: process.env.HF_TOKEN,
});

const generateAI = async (ideaText) => {
try {
    const completion = await client.chat.completions.create({
    model: "deepseek-ai/DeepSeek-V4-Pro:featherless-ai",

    messages: [
        {
        role: "system",
        content: `
You are a product strategist AI.

Your task is to convert a user's idea into a clear execution plan.

STRICT RULES:
- Respond ONLY in valid JSON
- Do NOT include any extra text
- Generate EXACTLY 6 steps (no more, no less)
- Each step must be actionable and practical
- Steps must be in logical order to build the product
- Keep each step concise (1-2 lines)

Output format:
{
"overview": "1-2 line summary of the idea",
"steps": [
    "Step 1...",
    "Step 2...",
    "Step 3...",
    "Step 4...",
    "Step 5...",
    "Step 6..."
]
}
        `,
        },
        {
        role: "user",
        content: `Idea: ${ideaText}`,
        },
    ],
    });

    const raw = completion.choices[0].message.content;

    // Clean markdown if model wraps JSON in ```json
    const cleaned = raw.replace(/```json|```/g, "").trim();

    const parsed = JSON.parse(cleaned);

    return parsed;

} catch (error) {
    console.error("AI generation error:", error);
    throw new Error("Failed to generate AI response");
}
};


//add a new idea for a user
async function handleNewIdea(req, res) {

    console.log("recieved a add idea request from frontend");

    try {
        const title = req.body.title;
        const idea = req.body.idea;
        const { userId } = getAuth(req);
        if (userId) {
            console.log("succesfully got the userID");
            
        }else {
            console.error("failed to get userID");
        }
        
        //place to add the AI model to generate the steps 
        console.time("AI");
        const results = await generateAI(idea);
        console.timeEnd("AI");

        const steps = results.steps;
        const overview = results.overview;

        //------------------------------

        console.log("Got everything, now adding all this to DB");

        //remark - instead of first saving response in DB & then returning the response to the user
        //return the response as soon as it is genrated by AI & in the backend, asynchronously add the response to DB for future retrievals

        res.status(200).json({steps : steps, overview : overview});

        
        console.time("DB");

        //db storage is a promise, & you have to catch the promise
        ideas.create({
            title : title,
            idea : idea,
            steps : steps,
            userId : userId,
            overview : overview,
        })
        .then(()=> {
            console.timeEnd("DB")
            console.log("idea succesfully saved to the DB");
        })
        .catch((db_error)=> {
            console.error("failed to save the idea to db", db_error.message);
        })

    } catch (error) {
        res.status(500).json({message : error.message});
    }
}

//Display ideas for a user
async function handleGetIdeas(req, res) {

    console.log("recieved a request to display ideas");

    try {
        const { userId } = getAuth(req);
        const ideas_arr = await ideas.find({userId: userId});
        

        console.log('ideas are', ideas_arr.length);
        if (ideas_arr.length >= 1) {
            console.log(ideas_arr[0].title);
        }

        console.log("retrieved all ideas of a user from db");


        res.status(200).json(ideas_arr);
    } catch (error) {
        res.status(500).json({message : error.message});
    }
}

//delete ideas
async function handleDeleteIdeas(req, res) {

    try {

        const { userId } = getAuth(req);
        const { id } = req.params;

        const idea = await ideas.findById(id);
        if (!idea || idea.userId.toString() !== userId) {
            return res.status(403).json({message : "unauthorized"});
        }

        await ideas.findByIdAndDelete(id);

        res.json({message : "deleted"});
        
    } catch (error) {
        res.status(500).json({message : error.message});
    }
};

async function handleShowIdea(req, res) {
    try {
        const { id } = req.params;
        const { userId } = getAuth(req);

        const idea = await ideas.findById(id);

        if (!idea || idea.userId.toString() !== userId) {
            return res.status(403).json({message : "unauthorized"});
        }
        else {
            return res.status(200).json(idea);
        }

    } catch (error) {
        res.status(500).json({message : error.message});
    }
}

module.exports = {
    handleNewIdea,
    handleGetIdeas,
    handleDeleteIdeas,
    handleShowIdea
}


