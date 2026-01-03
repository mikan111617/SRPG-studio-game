
/*--------------------------------------------------------------------------
  
  マーキング機能を完全に無効化します。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2016/05/12 公開
  
--------------------------------------------------------------------------*/

(function() {

MarkingPanel.startMarkingPanel = function() {
};

MarkingPanel.drawMarkingPanel = function() {
};

MarkingPanel.updateMarkingPanel = function() {
};

MarkingPanel.updateMarkingPanelFromUnit = function() {
};

MarkingPanel.isMarkingEnabled = function() {
	return false;
};

var alias1 = ConfigWindow._configureConfigItem;
ConfigWindow._configureConfigItem = function(groupArray) {
	var i, count;
	
	alias1.call(this, groupArray);
	
	count = groupArray.length;
	for (i = 0; i < count; i++) {
		if (groupArray[i].getConfigItemTitle() === StringTable.Config_EnemyMarking) {
			groupArray.splice(i, 1);
			break;
		}
	}
};

})();
