const mongoose = require('mongoose');

const idea_schema = new mongoose.Schema({
    title : {
        type : String,
        required : true,
    },
    idea : {
        type : String,
        required : true,
    },
    steps : {
        type : [String],
        requires : true,
    },
    userId : {
        type : String,
        required : true,
    },
    overview : {
        type : String,
        required : true,
    },

});

const ideas = mongoose.model("ideas", idea_schema);
module.exports = ideas;
