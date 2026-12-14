---
"@amerfathullah/myds-react": patch
"@govtechmy/myds-docs": patch
---

CookieBannerPreferencesTrigger with `asChild` now renders your element through Button, as `<Button asChild>` does. Before, the element got a stray `variant` attribute and none of Button's classes. `<CookieBannerPreferencesTrigger asChild><button type="button">Customise</button></CookieBannerPreferencesTrigger>` rendered `<button type="button" variant="primary-outline" class="w-full justify-center sm:w-auto">`: plain black text beside the other action buttons, with the browser's focus outline instead of the MYDS ring. HTML doesn't define a `variant` attribute, and React logged no warning. A component child, such as another library's button, received `variant` and `size` props it may read as its own.

The same trigger now renders `<button type="button" class="group flex select-none items-center gap-1.5 rounded-md font-body font-medium focus-visible:outline-hidden transition disabled:cursor-not-allowed text-center active:translate-y-[0.5px] focus-visible:ring-3 focus-visible:ring-fr-primary bg-bg-white border border-otl-primary-200 text-txt-primary shadow-button hover:bg-bg-primary-50 disabled:bg-bg-white-disabled disabled:text-txt-primary-disabled disabled:border-transparent py-2 px-3 text-body-md w-full justify-center sm:w-auto">`, the same classes a trigger without `asChild` renders.

- **No `variant` or `size`.** Your element gets no `variant` attribute, and a component child gets no `variant` or `size` prop.
- **Button's classes and focus ring.** Your element, whether a `<button>`, an `<a>` or a component, looks and focuses like the trigger without `asChild`.
- **The trigger's `variant` and `size`.** `variant` and `size` set on the trigger now style your element, and a `ButtonIcon` inside it takes the trigger's size.
- **Still the same behaviour.** A click toggles the view and moves focus, your element's own `onClick` runs first, and a ref on the trigger resolves to your element.

**If your child is a MYDS Button,** it now takes the trigger's `variant` and `size`, as any child of `<Button asChild>` does: the trigger's classes come last in its class list, so they win. `<CookieBannerPreferencesTrigger asChild><Button variant="primary-fill" size="medium">` rendered primary-fill, and now renders primary-outline. A child Button with another variant, such as `default-outline`, can now mix the two, keeping the hover classes the trigger's variant doesn't set. Set `variant` and `size` on the trigger instead. A child Button with the trigger's own `variant` and `size` looks the same as before.

**If you put MYDS `<Button asChild variant="primary-outline" size="medium">` between the trigger and your element,** as a workaround, you can remove it. The trigger now does what the workaround did. Left in, it looks the same.

The props types and `@amerfathullah/myds-style` don't change, and a trigger without `asChild` renders as before.

The docs (EN/MS) now say what `asChild` does in the `CookieBannerPreferencesTrigger` props table.
