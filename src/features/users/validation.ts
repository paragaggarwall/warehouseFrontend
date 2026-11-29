// Quick feedback only. The API applies the same rules and has the final say
// (accounts/serializers.py and accounts/validators.py).
export const usernameError = (value: string) =>
  /^[\w.@+-]{3,150}$/.test(value.trim())
    ? undefined
    : "Enter 3-150 characters: English letters, digits and @ . + - _"

export const passwordError = (value: string) =>
  /^\S{12,128}$/.test(value) ? undefined : 'Enter 12-128 characters without spaces.'
