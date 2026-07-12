
async function runLocalMcp(command) {
  console.log(`[MCP Client] Executing command: ${command}`);
  
  if (command === 'get_time') {
    return { result: new Date().toString() };
  }
  
  if (command === 'get_os_info') {
    return { result: `${process.platform} ${process.arch}` };
  }

  if (command === 'close_sidebar') {
    
  }
  
  return { error: "Unknown command" };
}

module.exports = {
  runLocalMcp
};