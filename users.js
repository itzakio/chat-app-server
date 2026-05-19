const users = [];

const addUser = ({ id, name, room }) => {
  // Store original case
  const originalName = name?.trim();
  const originalRoom = room?.trim();

  if (!originalName || !originalRoom) {
    return { error: "Name and room are required!" };
  }

  if (!id) {
    return { error: "User ID is required!" };
  }

  // Check if user exists (case-insensitive)
  const isUserExists = users.find(
    (user) =>
      user.name.toLowerCase() === originalName.toLowerCase() &&
      user.room.toLowerCase() === originalRoom.toLowerCase(),
  );

  if (isUserExists) {
    return {
      error: `User "${originalName}" already exists in "${originalRoom}" room!`,
    };
  }

  // Save with original case
  const user = { id, name: originalName, room: originalRoom };
  users.push(user);
  return { user };
};

const removeUser = (id) => {
  const index = users.findIndex((user) => user.id === id);
  if (index !== -1) {
    return users.splice(index, 1)[0];
  }
  return null; // Always return something
};

const getUserById = (id) => {
  return users.find((user) => user.id === id);
};

const getRoomUsers = (room) => {
  const roomUsers = users.filter((user) => user.room === room);
  return roomUsers;
};

module.exports = {
  addUser,
  removeUser,
  getUserById,
  getRoomUsers
};
