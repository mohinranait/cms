"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Variants } from "framer-motion";
import type { Settings } from "@glossyglow/types/settings.type";
import { FaFacebookMessenger, FaTimes } from "react-icons/fa";
import { BsWhatsapp } from "react-icons/bs";
import { MdCall } from "react-icons/md";
import { FaMessage } from "react-icons/fa6";

const MessagingButton = ({ settings }: { settings: Settings }) => {
  const [isOpen, setIsOpen] = useState(false);

  // Dynamic Message Items
  const messageItems = useMemo(() => {
    const items = [];

    // Messenger
    if (settings?.facebook_link && settings.facebook_link !== "#") {
      const messengerUser = settings.facebook_link
        ?.split("/")
        .filter(Boolean)
        .pop();

      if (messengerUser) {
        items.push({
          id: "messenger",
          href: `https://m.me/${messengerUser}`,
          icon: <FaFacebookMessenger size={22} />,
          className: "bg-[#0084FF]",
          label: "Messenger",
        });
      }
    }

    // WhatsApp - Single
    if (settings?.whatsapp_link && settings.whatsapp_link !== "#") {
      items.push({
        id: "whatsapp",
        href: settings.whatsapp_link,
        icon: <BsWhatsapp size={22} />,
        className: "bg-[#25D366]",
        label: "WhatsApp",
      });
    }

    // Call
    if (settings?.phone && (settings.phone as unknown as string) !== "#") {
      items.push({
        id: "call",
        href: `tel:${settings.phone}`,
        icon: <MdCall size={24} />,
        className: "bg-[#333333]",
        label: "Call",
        isCall: true,
      });
    }

    return items;
  }, [settings]);

  // Container Animation
  const containerVariants: Variants = {
    closed: {
      transition: {
        staggerChildren: 0.05,
        staggerDirection: -1,
      },
    },

    open: {
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.05,
      },
    },
  };

  // Item Animation
  const itemVariants: Variants = {
    closed: {
      opacity: 0,
      scale: 0.3,
      y: 25,
    },

    open: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 500,
        damping: 25,
      },
    },
  };

  return (
    <div className="fixed right-5 bottom-[75px] z-[100]">
      {/* Message Options */}
      <motion.div
        variants={containerVariants}
        initial="closed"
        animate={isOpen ? "open" : "closed"}
        className="flex flex-col items-center gap-3"
      >
        <AnimatePresence>
          {isOpen &&
            messageItems.map((item) => (
              <motion.a
                key={item.id}
                href={item.href}
                target={item.isCall ? "_self" : "_blank"}
                rel={item.isCall ? undefined : "noopener noreferrer"}
                variants={itemVariants}
                initial="closed"
                animate="open"
                exit="closed"
                whileHover={{
                  scale: 1.1,
                }}
                whileTap={{
                  scale: 0.9,
                }}
                className={`
                  ${item.className}
                  flex
                  h-12
                  w-12
                  items-center
                  justify-center
                  rounded-full
                  text-white
                  shadow-lg
                  cursor-pointer
                `}
                aria-label={item.label}
                title={item.label}
              >
                {item.icon}
              </motion.a>
            ))}
        </AnimatePresence>

        {/*  Main Pink Button */}
        <motion.button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          whileHover={{
            scale: 1.08,
          }}
          whileTap={{
            scale: 0.92,
          }}
          className="
            flex
            h-12
            w-12
            items-center
            justify-center
            rounded-full
            bg-[var(--color-primary-text)]  text-[var(--color-primary)]
            border 
            border-[var(--color-primary)]
            cursor-pointer
            transition-all
            duration-300
            ease-in-out
            shadow-xl
          "
          aria-label={
            isOpen ? "Close messaging options" : "Open messaging options"
          }
        >
          <AnimatePresence mode="wait" initial={false}>
            {isOpen ? (
              <motion.span
                key="close"
                initial={{
                  opacity: 0,
                  scale: 0.5,
                  rotate: -90,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  rotate: 0,
                }}
                exit={{
                  opacity: 0,
                  scale: 0.5,
                  rotate: 90,
                }}
                transition={{
                  duration: 0.2,
                }}
              >
                <FaTimes size={22} />
              </motion.span>
            ) : (
              <motion.span
                key="message"
                initial={{
                  opacity: 0,
                  scale: 0.5,
                  rotate: 90,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  rotate: 0,
                }}
                exit={{
                  opacity: 0,
                  scale: 0.5,
                  rotate: -90,
                }}
                transition={{
                  duration: 0.2,
                }}
              >
                <FaMessage size={22} />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </motion.div>
    </div>
  );
};

export default MessagingButton;
