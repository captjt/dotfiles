{
  lib,
  username,
  homeDirectory,
  ...
}:
{
  imports = [
    ./homebrew.nix
  ];

  # Determinate Nix manages the Nix install, daemon and /etc/nix/nix.conf
  # (flakes are on by default), so nix-darwin must not.
  nix.enable = false;

  nixpkgs.config.allowUnfree = true;

  system.primaryUser = username;
  system.stateVersion = 6;

  users.users.${username}.home = lib.mkDefault homeDirectory;
}
