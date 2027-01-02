import { useEffect, useState } from "react";

import { KEEP } from "../content";
import {
  createAccount,
  deleteAccount,
  findKey,
  Problem,
  readAccount,
  saveDay,
  saveDesigns,
  type IAccount,
  type INote,
} from "./client";
import { findKept, keepKey } from "./key";

const GONE = 404;

const isGone = (error: unknown) => error instanceof Problem && error.status === GONE;
const messageOf = (error: unknown) => (error instanceof Problem ? error.message : KEEP.failed);

export interface ILogin {
  /** The saved wallpaper, once someone is logged in and it has loaded. */
  account: IAccount | undefined;
  /** The link for the phone. What follows the # lets its owner change the wallpaper. */
  link: string | undefined;
  key: string | undefined;
  isBusy: boolean;
  problem: string | undefined;
  /** These return whether it worked. If not, `problem` says why. */
  create: (design: string) => Promise<boolean>;
  logIn: () => Promise<boolean>;
  save: (designs: readonly string[]) => Promise<boolean>;
  note: (day: string, note: INote) => Promise<boolean>;
  remove: () => Promise<boolean>;
  logOut: () => void;
}

export function useAccount(): ILogin {
  const [key, setKey] = useState(findKept);
  const [account, setAccount] = useState<IAccount>();
  const [isBusy, setIsBusy] = useState(key !== undefined);
  const [problem, setProblem] = useState<string>();

  const leave = () => {
    keepKey(undefined);
    setKey(undefined);
    setAccount(undefined);
  };

  const run = async (act: () => Promise<void>) => {
    setIsBusy(true);
    setProblem(undefined);

    try {
      await act();

      return true;
    } catch (error) {
      if (isGone(error)) leave();

      setProblem(messageOf(error));

      return false;
    } finally {
      setIsBusy(false);
    }
  };

  const open = async (next: string) => {
    setAccount(await readAccount(next));
    setKey(next);
    keepKey(next);
  };
  const change = (act: (own: string) => Promise<IAccount>) =>
    run(async () => {
      if (key) setAccount(await act(key));
    });

  useEffect(() => {
    if (!key || account) return;

    let isCurrent = true;

    readAccount(key)
      .then((its) => isCurrent && setAccount(its))
      .catch((error: unknown) => {
        if (!isCurrent) return;
        // A wallpaper deleted on another device leaves a key that opens nothing.
        if (isGone(error)) leave();

        setProblem(messageOf(error));
      })
      .finally(() => isCurrent && setIsBusy(false));

    return () => {
      isCurrent = false;
    };
  }, [key, account]);

  return {
    account,
    link: account && key && `${window.location.origin}${account.path}#${key}`,
    key,
    isBusy,
    problem,
    create: (design) => run(async () => open(await createAccount(design))),
    logIn: () => run(async () => open(await findKey())),
    save: (designs) => change((own) => saveDesigns(own, designs)),
    note: (day, note) => change((own) => saveDay(own, day, note)),
    remove: () =>
      run(async () => {
        if (key) await deleteAccount(key);

        leave();
      }),
    logOut: () => {
      setProblem(undefined);
      leave();
    },
  };
}
