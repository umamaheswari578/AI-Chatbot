const Message = ({ role, text }) => {
  const isUser = role === "user";

  return (
    <div
      className={`max-w-[75%] px-4 py-3 rounded-2xl backdrop-blur-md ${
        isUser
          ? "ml-auto bg-blue-500/30 text-white"
          : "mr-auto bg-white/20 text-gray-100"
      }`}
    >
      {text}
    </div>
  );
};

export default Message;
