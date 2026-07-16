import { Member, MemberDocument } from '../db/models/Member';
import { Direction } from './progressService';

export function listActiveMembers(groupId: number): Promise<MemberDocument[]> {
  return Member.find({ groupId, isActive: true }).sort({ fullName: 1 }).exec();
}

export function getMember(id: string): Promise<MemberDocument | null> {
  return Member.findById(id).exec();
}

export function createMember(
  groupId: number,
  fullName: string,
  currentPage = 0,
  direction: Direction = 'front',
  phone?: string,
): Promise<MemberDocument> {
  return Member.create({ groupId, fullName, currentPage, direction, phone });
}

export async function setMemberDirection(
  id: string,
  direction: Direction,
): Promise<MemberDocument | null> {
  return Member.findByIdAndUpdate(id, { direction }, { new: true }).exec();
}

export async function setMemberPage(id: string, page: number): Promise<MemberDocument | null> {
  return Member.findByIdAndUpdate(id, { currentPage: page }, { new: true }).exec();
}

export async function renameMember(id: string, fullName: string): Promise<MemberDocument | null> {
  return Member.findByIdAndUpdate(id, { fullName }, { new: true }).exec();
}

export async function deactivateMember(id: string): Promise<MemberDocument | null> {
  return Member.findByIdAndUpdate(id, { isActive: false }, { new: true }).exec();
}
