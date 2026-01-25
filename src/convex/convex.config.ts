import { defineComponent } from "convex/server";
import agent from "@convex-dev/agent/convex.config";

const feedback = defineComponent("feedback");
feedback.use(agent);

export default feedback;
