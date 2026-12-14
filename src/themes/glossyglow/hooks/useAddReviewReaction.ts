import { toast } from "react-toastify";
import { useAppSelector } from "@glossyglow/store/hooks";
import { useAddReviewReactMutation } from "@glossyglow/store/api/productReviewAPI";

/**
 * The `useAddReviewReaction` function is a custom hook that handles adding reactions to reviews and
 * displays an error message if the user is not logged in.
 * @returns The function `useAddReviewReaction` returns an object with a single property
 * `handleReviewReact`, which is a function.
 */
const useAddReviewReaction = () => {
	const { user } = useAppSelector((state) => state.auth);
	const [addReviewReact] = useAddReviewReactMutation();

	const handleReviewReact = (type: string, commentId: number) => {
		if (!user) {
			toast.error("You're not logged in");
			return;
		}
		const newReact = {
			comment_id: commentId,
			type,
		};
		addReviewReact(newReact)
			.unwrap()
			.then((response) => {
				// console.log(response);
				// toast.success("React Success!");
			})
			.catch((error: unknown) => {
				// toast.error("Failed to React");
				console.log(error);
			});
	};
	return {
		handleReviewReact,
	};
};

export default useAddReviewReaction;
