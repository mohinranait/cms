"use client";
import { useLocale } from "next-intl";
import { useState } from "react";
import QAItem from "./elements/QAItem";
import { useGetFaqsQuery } from "@glossyglow/store/api/faqsAPI";
import ItemsListLoader from "./elements/loaders/ItemsListLoader";

export default function QNAItems() {
	const locale = useLocale();
	const { data, isLoading } = useGetFaqsQuery({ locale });
	const [open, setOpen] = useState<number | null>(0);
	const faqs = data?.data || [];

	const toggleOpen = (index?: number) => {
		if (open === index) {
			setOpen(null);
		}

		setOpen(index as number);
	};
	return (
		<div className="qna-wpr">
			{isLoading ? (
				<ItemsListLoader numItems={3} noImage={true} viewBoxWidth={900} />
			) : (
				faqs?.map((item, index) => (
					<QAItem
						item={{ ...item, index }}
						key={index}
						open={open === index}
						toggleOpen={toggleOpen}
					/>
				))
			)}
		</div>
	);
}
