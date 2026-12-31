/// <reference lib="dom" />
import { expect, type Locator, type Page } from "@playwright/test";

import { CALENDARS, FORM, LINK, PREVIEW, type TCalendar } from "../../src/content/strings";

type TQuery = Record<string, string>;

/** The studio as someone using it sees it: labels, choices and the finished link. */
export class Studio {
  readonly page: Page;
  readonly link: Locator;
  readonly phone: Locator;
  readonly grid: Locator;

  constructor(page: Page) {
    this.page = page;
    this.link = page.getByLabel(LINK.field, { exact: true });
    this.phone = page.getByRole("combobox", { name: FORM.phone, exact: true });
    this.grid = page.getByRole("group", { name: PREVIEW.grid });
  }

  async open(address: string) {
    await this.page.goto(address);
    await expect(this.grid).toBeVisible();
  }

  option(question: string, answer: string): Locator {
    const options = this.page.getByRole("group", { name: question, exact: true });

    return options.locator("label").filter({ hasText: new RegExp(`^${answer}`) });
  }

  async choose(question: string, answer: string) {
    const option = this.option(question, answer);

    await option.click();
    await expect(option.getByRole("radio")).toBeChecked();
  }

  async count(calendar: TCalendar) {
    await this.choose(FORM.calendar, CALENDARS[calendar].name);
  }

  /** A calendar can share its name with a field, so choices are left out. */
  field(label: string): Locator {
    return this.page
      .getByLabel(label, { exact: true })
      .and(this.page.locator("input:not([type=radio])"));
  }

  async fill(label: string, value: string) {
    await this.field(label).fill(value);
  }

  async searchPhone(text: string) {
    await this.phone.click();
    await this.phone.pressSequentially(text);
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
