"use client";
import type { SizeChart } from "@glossyglow/types/product.type";
import React from "react";
import Modal from "../elements/Modal";
// import ViewHTML from "../elements/ViewHTML";
import Image from "next/image";

interface SizeChartModalProps {
  showModal: boolean;
  setShowModal: (show: boolean) => void;
  sizeChart: SizeChart | null;
}

const SizeChartModal = ({ showModal, setShowModal, sizeChart }: SizeChartModalProps) => {
	return (
		<Modal
			showModal={showModal}
			setShowModal={setShowModal}
			title={"Size Chart"}
		>
			<div className="lg:min-w-[27rem] text-slate-600">
				{/* <ViewHTML htmlText={sizeChart} /> */}
				<Image
					src={sizeChart?.image as string}
					alt="size-chart"
					width={200}
					height={300}
					className="w-full md:w-[700px] h-auto object-contain rounded"
				/>
			</div>
		</Modal>
	);
};

export default SizeChartModal;
