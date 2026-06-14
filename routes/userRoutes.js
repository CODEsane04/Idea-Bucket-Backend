const express = require('express')
const { getAuth } = require("@clerk/express");

const router = express.Router();

const {handleNewIdea, handleGetIdeas, handleDeleteIdeas, handleShowIdea} = require("../controllers/userControllers.js");

router.get("/", handleGetIdeas);
router.post("/add", handleNewIdea);
router.delete("/del/:id", handleDeleteIdeas);
router.get("/show/:id", handleShowIdea);

module.exports = router;