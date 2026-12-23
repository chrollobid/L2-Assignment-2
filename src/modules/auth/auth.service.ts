import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import env from "../../config/env";
import { AppError } from "../../utils/AppError";
import * as userRepository from "./auth.repository";
import type { LoginInput, SignupInput } from "./auth.validation";

const SALT_ROUNDS = 10;
const duplicateEmail = () => new AppError(409, "Email already registered");

export const signup = async (input: SignupInput) => {
  if (await userRepository.findByEmail(input.email)) throw duplicateEmail();

  const password = await bcrypt.hash(input.password, SALT_ROUNDS);
  try {
    return await userRepository.create({ ...input, password });
  } catch (error) {
    if ((error as { code?: string }).code === "23505") throw duplicateEmail();
    throw error;
  }
};

export const login = async ({ email, password }: LoginInput) => {
  const user = await userRepository.findByEmail(email);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = jwt.sign({ id: user.id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

  return {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  };
};
