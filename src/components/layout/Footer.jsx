function Footer() {
  return (
    <footer className="flex flex-col items-center justify-between gap-2 border-t border-outline-variant bg-surface-container-lowest px-6 py-4 text-xs text-on-surface-variant sm:flex-row">
      <p>© {new Date().getFullYear()} Feedback Management System</p>
      <div className="flex gap-4">
        <a href="#" className="hover:text-primary">
          Privacy Policy
        </a>
        <a href="#" className="hover:text-primary">
          Support
        </a>
      </div>
    </footer>
  );
}

export default Footer;
