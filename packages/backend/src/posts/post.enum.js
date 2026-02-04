"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InterviewStatus = exports.PostType = void 0;
// src/posts/post.enum.ts
var PostType;
(function (PostType) {
    PostType["INTERVIEW"] = "INTERVIEW";
    PostType["WORK"] = "WORK";
})(PostType || (exports.PostType = PostType = {}));
var InterviewStatus;
(function (InterviewStatus) {
    InterviewStatus["OFFER"] = "OFFER";
    InterviewStatus["REJECT"] = "REJECT";
    InterviewStatus["WAITING"] = "WAITING";
    InterviewStatus["NO_OFFER"] = "NO_OFFER";
})(InterviewStatus || (exports.InterviewStatus = InterviewStatus = {}));
