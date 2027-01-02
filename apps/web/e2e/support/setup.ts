/// <reference lib="dom" />
import { expect, type Locator, type Page } from "@playwright/test";

import { CALENDARS, LINK, PANEL, PREVIEW, type TCalendar } from "../../src/content";

type TQuery = Record<string, string>;
type TPlatform = keyof typeof PANEL.platforms;

/** The setup panel as someone using it sees it: labels, choices and the finished link. */
export class Setup {
  readonly page: Page;
  readonly panel: Locator;
  readonly link: Locator;
  readonly grid: Locator;
  readonly screen: Locator;

  constructor(page: Page) {
    const names = Object.values(CALENDARS).map(({ name }) => name);

    this.page = page;
    this.panel = page.getByRole("dialog", { name: new RegExp(`^(${names.join("|")})$`) });
    this.link = page.getByRole("textbox", { name: LINK.field });
    this.grid = page.getByRole("group", { name: PREVIEW.grid });
    this.screen = page.getByRole("img", { name: PREVIEW.label });
  }

  /** The phone question only comes up when the address has no details yet. */
  async open(address: string, platform: TPlatform = "iphone") {
    await this.page.goto(address);

    if (!address.includes("?") && !(await this.knowsPhone())) await this.pickPlatform(platform);

    await this.expectReady();
  }

  /** The panel hears the keyboard once focus is in it, a few frames after it shows. */
  async expectReady() {
    await expect(this.grid).toBeVisible();
    await this.unfold();
    await expect(this.page.locator("[role=dialog]:focus, [role=dialog] :focus")).toHaveCount(1);
  }

  /** On a phone, the page can tell which kind it is. */
  private knowsPhone(): Promise<boolean> {
    return this.page.evaluate(() => /iPhone|Android/.test(navigator.userAgent));
  }

  /** Opens every part of the form, so each choice can be reached. */
  async unfold() {
    await this.panel
      .locator(".folds > details:not([open]) > summary")
      .evaluateAll((rows) => rows.forEach((row) => row instanceof HTMLElement && row.click()));
  }

  async pickPlatform(platform: TPlatform) {
    await expect(this.page.getByRole("heading", { name: PANEL.phoneTitle })).toBeVisible();
    await this.panel
      .getByRole("button", { name: `${PANEL.platforms[platform]} ${PANEL.apps[platform]}` })
      .click();
  }

  async expectOpen(calendar: TCalendar) {
    await expect(this.page.getByRole("dialog", { name: CALENDARS[calendar].name })).toBeVisible();
    await expect(this.page).toHaveURL(new RegExp(`/${calendar}(\\?|$)`));
    await expect(this.page).toHaveTitle(CALENDARS[calendar].title);
  }

  async expectClosed() {
    await expect(this.panel).toBeHidden();
    await expect(this.page).toHaveURL(/^[^/]+\/\/[^/]+\/$/);
  }

  option(question: string, answer: string): Locator {
    return this.panel
      .getByRole("radiogroup", { name: question, exact: true })
      .getByRole("radio", { name: answer, exact: true });
  }

  async choose(question: string, answer: string) {
    await this.option(question, answer).click();
    await expect(this.option(question, answer)).toBeChecked();
  }

  field(label: string): Locator {
    return this.panel.getByRole("textbox", { name: label, exact: true });
  }

  date(label: string): Locator {
    return this.panel.getByRole("group", { name: label, exact: true });
  }

  /** Types into the date the way the visitor's language orders it: month, day, year. */
  async typeDate(label: string, monthDayYear: string) {
    await this.date(label).getByRole("spinbutton", { name: "month" }).click();
    await this.page.keyboard.type(monthDayYear);
  }

  picker(label: string): Locator {
    return this.panel.getByRole("combobox", { name: label, exact: true });
  }

  /** On a phone the list has a sheet of its own, and a button opens it. */
  async openSheet(label: string) {
    await this.panel.getByRole("button", { name: new RegExp(`^${label}: `) }).tap();
    await expect(this.page.getByRole("dialog", { name: label, exact: true })).toBeVisible();
  }

  options(label: string): Locator {
    return this.page.getByRole("listbox", { name: label }).getByRole("option");
  }

  async search(label: string, text: string) {
    await this.picker(label).click();
    await expect(this.picker(label)).toHaveAttribute("aria-expanded", "true");
    await this.picker(label).pressSequentially(text);
  }

  async query(): Promise<TQuery> {
    const text = (await this.link.count()) ? await this.link.inputValue() : "";

    return URL.canParse(text) ? Object.fromEntries(new URL(text).searchParams) : {};
  }

  async expectLink(expected: TQuery) {
    await expect.poll(() => this.query()).toMatchObject(expected);
  }

  /** Downloads the link like a phone would and lets the browser decode the picture. */
  async expectPng(width: number, height: number) {
    const url = await this.link.inputValue();
    const picture = await this.page.evaluate(async (address) => {
      const response = await fetch(address);
      const type = response.headers.get("content-type");

      if (!response.ok) return { status: response.status, type };

      const image = await createImageBitmap(await response.blob());

      return { status: response.status, type, width: image.width, height: image.height };
    }, url);

    expect(picture).toEqual({ status: 200, type: "image/png", width, height });
  }
}
